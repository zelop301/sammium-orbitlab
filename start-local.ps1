$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$Host.UI.RawUI.WindowTitle = 'OrbitLabs 6.0 - Phase 7.2 Render Recovery Local Server'

function Get-AvailablePort {
    foreach ($candidate in 8080..8090) {
        $probe = $null
        try {
            $probe = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $candidate)
            $probe.Start()
            $probe.Stop()
            return $candidate
        }
        catch {
            if ($null -ne $probe) {
                try { $probe.Stop() } catch { }
            }
        }
    }
    throw 'No available local port was found between 8080 and 8090.'
}

Write-Host ''
Write-Host '============================================================' -ForegroundColor Cyan
Write-Host ' ORBITLABS 6.0 - JOVIAN FRONTIER PHASE 7.2 RENDER RECOVERY' -ForegroundColor Cyan
Write-Host ' One-click local launcher hotfix' -ForegroundColor DarkCyan
Write-Host '============================================================' -ForegroundColor Cyan
Write-Host ''

$port = Get-AvailablePort
$baseUrl = "http://127.0.0.1:$port/"
$url = "${baseUrl}?v=7.2.0"
$serverScript = Join-Path $PSScriptRoot 'server.ps1'

Write-Host "Starting the simulator at $url" -ForegroundColor Yellow
$job = Start-Job -FilePath $serverScript -ArgumentList $port, $PSScriptRoot

try {
    $ready = $false
    for ($attempt = 1; $attempt -le 30; $attempt++) {
        Start-Sleep -Milliseconds 250

        if ($job.State -eq 'Failed' -or $job.State -eq 'Stopped') {
            break
        }

        try {
            $response = Invoke-WebRequest -Uri $baseUrl -UseBasicParsing -TimeoutSec 1
            if ($response.StatusCode -eq 200) {
                $ready = $true
                break
            }
        }
        catch { }
    }

    if (-not $ready) {
        Write-Host ''
        Write-Host 'The local server could not start.' -ForegroundColor Red
        Receive-Job -Job $job -Keep -ErrorAction SilentlyContinue | Out-Host
        throw 'OrbitLabs launcher startup failed.'
    }

    Write-Host 'Server online. Opening your browser...' -ForegroundColor Green
    Start-Process $url
    Write-Host ''
    Write-Host 'IMPORTANT: Keep this window open while playing.' -ForegroundColor Yellow
    Write-Host "Game address: $url" -ForegroundColor White
    Write-Host 'Press ENTER here when you are finished to stop the server.' -ForegroundColor DarkGray
    [void](Read-Host)
}
catch {
    Write-Host ''
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host 'Press ENTER to close.' -ForegroundColor DarkGray
    [void](Read-Host)
}
finally {
    if ($null -ne $job) {
        Stop-Job -Job $job -ErrorAction SilentlyContinue
        Remove-Job -Job $job -Force -ErrorAction SilentlyContinue
    }
}
