# App-sinhton - open Windows Firewall for the Tier-2 LAN server (TCP 8765).
# Called by mo-tuong-lua.bat. Requires Administrator (self-elevates).
# 1) Removes inbound BLOCK rules that Windows created for python.exe when the firewall
#    prompt was cancelled (block rules always win over allow rules).
# 2) Adds one inbound ALLOW rule "App-sinhton LAN 8765" for TCP 8765 on Private + Public profiles.
# Undo: run mo-tuong-lua.bat -Remove
param([int]$Port = 8765, [switch]$Remove)

$ErrorActionPreference = 'Stop'
$RuleName = "App-sinhton LAN $Port"

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    $argList = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"", '-Port', $Port)
    if ($Remove) { $argList += '-Remove' }
    Start-Process -FilePath 'powershell.exe' -ArgumentList $argList -Verb RunAs
    exit 0
}

try {
    if ($Remove) {
        Remove-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue
        Write-Host "Da xoa rule '$RuleName'." -ForegroundColor Green
    } else {
        $blocked = Get-NetFirewallRule -Direction Inbound -Action Block -ErrorAction SilentlyContinue |
            Where-Object { ($_ | Get-NetFirewallApplicationFilter).Program -match 'python' }
        foreach ($r in $blocked) {
            Write-Host ("Xoa rule CHAN python: " + $r.DisplayName + " [" + $r.Profile + "]") -ForegroundColor Yellow
            Remove-NetFirewallRule -Name $r.Name
        }
        Remove-NetFirewallRule -DisplayName $RuleName -ErrorAction SilentlyContinue
        New-NetFirewallRule -DisplayName $RuleName -Direction Inbound -Action Allow -Protocol TCP `
            -LocalPort $Port -Profile Private, Public | Out-Null
        Write-Host "OK: da mo cong TCP $Port cho may chu App-sinhton." -ForegroundColor Green
        Write-Host "Bay gio chay lai start-lan-server.bat va mo dia chi http://<IP>:$Port tren dien thoai."
        $profiles = Get-NetConnectionProfile -ErrorAction SilentlyContinue
        foreach ($p in $profiles) {
            Write-Host ("Mang dang dung: " + $p.Name + " -> " + $p.NetworkCategory)
        }
    }
} catch {
    Write-Host ("LOI: " + $_.Exception.Message) -ForegroundColor Red
}
Write-Host ""
Read-Host "Nhan Enter de dong"
