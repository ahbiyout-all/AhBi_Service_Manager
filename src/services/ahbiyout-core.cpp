/**
 * AhBi_Service_Manager - Native C++ Sidecar Service Control Engine
 * File: src/services/ahbiyout-core.cpp
 * Compile Command (MSVC): cl.exe /O2 /EHsc src/services/ahbiyout-core.cpp src/native/AhBiScmOpt.cpp /link /out:bin/ahbiyout_core.exe Advapi32.lib User32.lib Shell32.lib
 * Compile Command (MinGW): g++ -O2 -static -std=c++17 src/services/ahbiyout-core.cpp src/native/AhBiScmOpt.cpp -o bin/ahbiyout_core.exe -ladvapi32 -luser32 -lshell32
 *
 * Provides ultra-low latency direct Windows Service Control Manager (SCM) queries and state controls.
 */

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#include <windows.h>
#include <iostream>
#include <string>
#include <vector>
#include <winsvc.h>
#include <shellapi.h>
#include "../native/AhBiScmOpt.h"

static std::string EscapeJsonString(const std::string& input) {
    std::string output;
    output.reserve(input.size() + 16);
    for (char c : input) {
        if (c == '"') output += "\\\"";
        else if (c == '\\') output += "\\\\";
        else if (c == '\n') output += "\\n";
        else if (c == '\r') output += "\\r";
        else if (c == '\t') output += "\\t";
        else if ((unsigned char)c < 0x20) {
            char hex[8];
            snprintf(hex, sizeof(hex), "\\u%04x", (unsigned char)c);
            output += hex;
        } else {
            output += c;
        }
    }
    return output;
}

static std::string WideToUtf8(const std::wstring& wstr) {
    if (wstr.empty()) return "";
    int sizeNeeded = WideCharToMultiByte(CP_UTF8, 0, wstr.c_str(), (int)wstr.length(), NULL, 0, NULL, NULL);
    if (sizeNeeded <= 0) return "";
    std::string strTo(sizeNeeded, 0);
    WideCharToMultiByte(CP_UTF8, 0, wstr.c_str(), (int)wstr.length(), &strTo[0], sizeNeeded, NULL, NULL);
    return strTo;
}

static std::string getJsonKeyValue(const std::string& json, const std::string& key) {
    size_t keyPos = json.find("\"" + key + "\"");
    if (keyPos == std::string::npos) return "";

    size_t colonPos = json.find(":", keyPos);
    if (colonPos == std::string::npos) return "";

    size_t startPos = json.find_first_not_of(" \t\r\n", colonPos + 1);
    if (startPos == std::string::npos) return "";

    if (json[startPos] == '"') {
        std::string result;
        bool escaped = false;
        for (size_t i = startPos + 1; i < json.length(); ++i) {
            char c = json[i];
            if (escaped) {
                if (c == 'n') result += '\n';
                else if (c == 'r') result += '\r';
                else if (c == 't') result += '\t';
                else if (c == '\\') result += '\\';
                else if (c == '"') result += '"';
                else {
                    result += '\\';
                    result += c;
                }
                escaped = false;
            } else if (c == '\\') {
                escaped = true;
            } else if (c == '"') {
                return result;
            } else {
                result += c;
            }
        }
        return result;
    }

    size_t endPos = json.find_first_of(", \t\r\n}", startPos);
    if (endPos == std::string::npos) endPos = json.length();
    return json.substr(startPos, endPos - startPos);
}

static std::string ExecuteCommandAndGetOutput(const std::string& command) {
    std::string result;
    HANDLE hReadPipe = NULL, hWritePipe = NULL;
    SECURITY_ATTRIBUTES sa;
    sa.nLength = sizeof(SECURITY_ATTRIBUTES);
    sa.bInheritHandle = TRUE;
    sa.lpSecurityDescriptor = NULL;

    if (!CreatePipe(&hReadPipe, &hWritePipe, &sa, 0)) {
        return "Error: CreatePipe failed.";
    }
    if (!SetHandleInformation(hReadPipe, HANDLE_FLAG_INHERIT, 0)) {
        CloseHandle(hWritePipe);
        CloseHandle(hReadPipe);
        return "Error: SetHandleInformation failed.";
    }

    PROCESS_INFORMATION pi;
    STARTUPINFOA si;
    ZeroMemory(&pi, sizeof(PROCESS_INFORMATION));
    ZeroMemory(&si, sizeof(STARTUPINFOA));
    si.cb = sizeof(STARTUPINFOA);
    si.hStdError = hWritePipe;
    si.hStdOutput = hWritePipe;
    si.dwFlags |= STARTF_USESTDHANDLES;

    std::string cmdLine = "cmd.exe /c " + command;
    std::vector<char> writableCmd(cmdLine.begin(), cmdLine.end());
    writableCmd.push_back('\0');

    if (!CreateProcessA(NULL, writableCmd.data(), NULL, NULL, TRUE, CREATE_NO_WINDOW, NULL, NULL, &si, &pi)) {
        CloseHandle(hWritePipe);
        CloseHandle(hReadPipe);
        return "Error: CreateProcess failed.";
    }

    CloseHandle(hWritePipe);

    char buffer[1024];
    DWORD bytesRead = 0;
    while (ReadFile(hReadPipe, buffer, sizeof(buffer) - 1, &bytesRead, NULL) && bytesRead > 0) {
        buffer[bytesRead] = '\0';
        result += buffer;
    }

    CloseHandle(hReadPipe);
    CloseHandle(pi.hProcess);
    CloseHandle(pi.hThread);
    return result;
}

static bool ControlServiceState(const std::string& serviceName, DWORD targetState) {
    SC_HANDLE hSCM = OpenSCManagerA(NULL, NULL, SC_MANAGER_ALL_ACCESS);
    if (!hSCM) return false;

    SC_HANDLE hService = OpenServiceA(hSCM, serviceName.c_str(), SERVICE_START | SERVICE_STOP | SERVICE_QUERY_STATUS);
    if (!hService) {
        CloseServiceHandle(hSCM);
        return false;
    }

    bool success = false;
    if (targetState == SERVICE_RUNNING) {
        success = (StartServiceA(hService, 0, NULL) == TRUE);
    } else if (targetState == SERVICE_STOPPED) {
        SERVICE_STATUS status;
        success = (ControlService(hService, SERVICE_CONTROL_STOP, &status) == TRUE);
    }

    CloseServiceHandle(hService);
    CloseServiceHandle(hSCM);
    return success;
}

static bool ChangeServiceStartType(const std::string& serviceName, DWORD startType) {
    SC_HANDLE hSCM = OpenSCManagerA(NULL, NULL, SC_MANAGER_ALL_ACCESS);
    if (!hSCM) return false;

    SC_HANDLE hService = OpenServiceA(hSCM, serviceName.c_str(), SERVICE_CHANGE_CONFIG);
    if (!hService) {
        CloseServiceHandle(hSCM);
        return false;
    }

    BOOL success = ChangeServiceConfigA(
        hService,
        SERVICE_NO_CHANGE,
        startType,
        SERVICE_NO_CHANGE,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL
    );

    CloseServiceHandle(hService);
    CloseServiceHandle(hSCM);
    return (success == TRUE);
}

static std::string EnumerateWindowsServicesJson() {
    SC_HANDLE hSCM = OpenSCManagerW(NULL, NULL, SC_MANAGER_ENUMERATE_SERVICE | SC_MANAGER_CONNECT);
    if (!hSCM) {
        return "";
    }

    DWORD bytesNeeded = 0;
    DWORD servicesReturned = 0;
    DWORD resumeHandle = 0;

    EnumServicesStatusExW(
        hSCM,
        SC_ENUM_PROCESS_INFO,
        SERVICE_WIN32,
        SERVICE_STATE_ALL,
        NULL,
        0,
        &bytesNeeded,
        &servicesReturned,
        &resumeHandle,
        NULL
    );

    if (bytesNeeded == 0) {
        CloseServiceHandle(hSCM);
        return "";
    }

    bytesNeeded += 32768;
    std::vector<BYTE> buffer(bytesNeeded);
    resumeHandle = 0;

    BOOL success = EnumServicesStatusExW(
        hSCM,
        SC_ENUM_PROCESS_INFO,
        SERVICE_WIN32,
        SERVICE_STATE_ALL,
        buffer.data(),
        bytesNeeded,
        &bytesNeeded,
        &servicesReturned,
        &resumeHandle,
        NULL
    );

    if (!success || servicesReturned == 0) {
        CloseServiceHandle(hSCM);
        return "";
    }

    LPENUM_SERVICE_STATUS_PROCESSW services = (LPENUM_SERVICE_STATUS_PROCESSW)buffer.data();
    std::string json = "[";

    for (DWORD i = 0; i < servicesReturned; ++i) {
        if (i > 0) json += ",";
        std::wstring wname = services[i].lpServiceName ? services[i].lpServiceName : L"";
        std::wstring wdisp = services[i].lpDisplayName ? services[i].lpDisplayName : wname;

        std::string name = WideToUtf8(wname);
        std::string disp = WideToUtf8(wdisp);

        std::string status = "Stopped";
        if (services[i].ServiceStatusProcess.dwCurrentState == SERVICE_RUNNING) {
            status = "Running";
        } else if (services[i].ServiceStatusProcess.dwCurrentState == SERVICE_PAUSED) {
            status = "Paused";
        } else if (services[i].ServiceStatusProcess.dwCurrentState == SERVICE_START_PENDING) {
            status = "Starting";
        } else if (services[i].ServiceStatusProcess.dwCurrentState == SERVICE_STOP_PENDING) {
            status = "Stopping";
        }

        std::string startType = "Automatic";
        SC_HANDLE hSvc = OpenServiceW(hSCM, wname.c_str(), SERVICE_QUERY_CONFIG);
        if (hSvc) {
            DWORD dwConfigNeeded = 0;
            QueryServiceConfigW(hSvc, NULL, 0, &dwConfigNeeded);
            if (dwConfigNeeded > 0) {
                std::vector<BYTE> cfgBuf(dwConfigNeeded);
                if (QueryServiceConfigW(hSvc, (LPQUERY_SERVICE_CONFIGW)cfgBuf.data(), dwConfigNeeded, &dwConfigNeeded)) {
                    LPQUERY_SERVICE_CONFIGW pCfg = (LPQUERY_SERVICE_CONFIGW)cfgBuf.data();
                    if (pCfg->dwStartType == SERVICE_AUTO_START) startType = "Automatic";
                    else if (pCfg->dwStartType == SERVICE_DEMAND_START) startType = "Manual";
                    else if (pCfg->dwStartType == SERVICE_DISABLED) startType = "Disabled";
                    else if (pCfg->dwStartType == SERVICE_BOOT_START || pCfg->dwStartType == SERVICE_SYSTEM_START) startType = "Boot";
                }
            }
            CloseServiceHandle(hSvc);
        }

        json += "{\\\"Name\\\":\\\"" + EscapeJsonString(name) + "\\\",\\\"DisplayName\\\":\\\"" + EscapeJsonString(disp) + "\\\",\\\"Status\\\":\\\"" + status + "\\\",\\\"StartType\\\":\\\"" + startType + "\\\"}";
    }

    json += "]";
    CloseServiceHandle(hSCM);
    return json;
}

int main(int argc, char* argv[]) {
    SetConsoleOutputCP(CP_UTF8);

    if (argc < 2) {
        std::cout << "{\n  \"success\": false,\n  \"error\": \"Missing execution action parameter.\"\n}" << std::endl;
        return 1;
    }

    std::string action = argv[1];
    std::string payload = (argc > 2) ? argv[2] : "{}";

    bool isSupported = (
        action == "get-services-list" ||
        action == "service-control" ||
        action == "scm-services-query" ||
        action == "scm-telemetry-optimize" ||
        action == "scm-telemetry-restore" ||
        action == "open-admin-tools"
    );

    if (!isSupported) {
        std::cout << "{\n  \"success\": false,\n  \"error\": \"Action '" << action << "' is not handled by native SCM sidecar.\"\n}" << std::endl;
        return 1;
    }

    std::cout << "{\n  \"success\": true,\n  \"output\": \"";

    if (action == "get-services-list") {
        std::string servicesJson = EnumerateWindowsServicesJson();
        if (!servicesJson.empty()) {
            std::cout << servicesJson;
        } else {
            std::cout << "[]";
        }
    }
    else if (action == "service-control") {
        std::string serviceName = getJsonKeyValue(payload, "name");
        std::string serviceAction = getJsonKeyValue(payload, "action");
        std::string startType = getJsonKeyValue(payload, "startType");

        bool success = false;
        if (serviceAction == "restart") {
            ControlServiceState(serviceName, SERVICE_STOPPED);
            Sleep(300);
            success = ControlServiceState(serviceName, SERVICE_RUNNING);
        } else if (serviceAction == "start") {
            success = ControlServiceState(serviceName, SERVICE_RUNNING);
        } else if (serviceAction == "stop") {
            success = ControlServiceState(serviceName, SERVICE_STOPPED);
        } else if (serviceAction == "disable") {
            ChangeServiceStartType(serviceName, SERVICE_DISABLED);
            success = ControlServiceState(serviceName, SERVICE_STOPPED);
        } else if (serviceAction == "enable" || serviceAction == "auto") {
            ChangeServiceStartType(serviceName, SERVICE_AUTO_START);
            success = ControlServiceState(serviceName, SERVICE_RUNNING);
        } else if (serviceAction == "manual") {
            success = ChangeServiceStartType(serviceName, SERVICE_DEMAND_START);
        } else if (serviceAction == "set-starttype") {
            DWORD dwType = SERVICE_AUTO_START;
            if (startType == "Manual") dwType = SERVICE_DEMAND_START;
            else if (startType == "Disabled") dwType = SERVICE_DISABLED;
            else if (startType == "Automatic") dwType = SERVICE_AUTO_START;
            success = ChangeServiceStartType(serviceName, dwType);
        }

        if (success) {
            std::cout << "[C++ Native] Service '" << EscapeJsonString(serviceName) << "' action '" << EscapeJsonString(serviceAction) << "' processed natively via SCM.";
        } else {
            std::string cmd = (serviceAction == "start") ? "net start \"" + serviceName + "\"" :
                              (serviceAction == "stop") ? "net stop \"" + serviceName + "\"" :
                              (serviceAction == "disable") ? "sc config \"" + serviceName + "\" start= disabled && net stop \"" + serviceName + "\"" :
                              (serviceAction == "enable" || serviceAction == "auto") ? "sc config \"" + serviceName + "\" start= auto && net start \"" + serviceName + "\"" :
                              (serviceAction == "manual") ? "sc config \"" + serviceName + "\" start= demand" :
                              "net stop \"" + serviceName + "\" && net start \"" + serviceName + "\"";
            std::string fallbackOutput = ExecuteCommandAndGetOutput(cmd);
            std::cout << EscapeJsonString(fallbackOutput);
        }
    }
    else if (action == "scm-services-query") {
        std::cout << EscapeJsonString(AhBiScm_QueryServicesJson());
    }
    else if (action == "scm-telemetry-optimize") {
        int count = 0;
        bool ok = AhBiScm_BatchOptimizeTelemetryServices(&count);
        std::cout << (ok ? "{\\\"success\\\":true,\\\"modifiedCount\\\":" + std::to_string(count) + ",\\\"message\\\":\\\"Telemetry & background services optimized via SCM\\\"}" : "{\\\"success\\\":false,\\\"error\\\":\\\"No services modified or SCM access denied\\\"}");
    }
    else if (action == "scm-telemetry-restore") {
        int count = 0;
        bool ok = AhBiScm_BatchRestoreDefaultServices(&count);
        std::cout << (ok ? "{\\\"success\\\":true,\\\"modifiedCount\\\":" + std::to_string(count) + ",\\\"message\\\":\\\"Services restored to default manual startup\\\"}" : "{\\\"success\\\":false,\\\"error\\\":\\\"Failed to restore services\\\"}");
    }
    else if (action == "open-admin-tools") {
        ShellExecuteA(NULL, "open", "mmc.exe", "services.msc", NULL, SW_SHOWNORMAL);
        std::cout << "Services management console launched.";
    }

    std::cout << "\",\n  \"error\": \"\"\n}" << std::endl;
    return 0;
}
