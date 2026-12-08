$ErrorActionPreference = "Stop"

$scriptDirectory = Split-Path -Parent $MyInvocation.MyCommand.Path
$importScript = Join-Path $scriptDirectory "import-bakalari.ps1"
$origin = "http://127.0.0.1:8765"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("$origin/")

function Send-Response {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [string]$ContentType,
    [string]$Body
  )

  $bytes = [System.Text.Encoding]::UTF8.GetBytes($Body)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = $ContentType
  $Response.ContentLength64 = $bytes.Length
  $Response.Headers["Cache-Control"] = "no-store"
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.Close()
}

function Send-Json {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [bool]$Ok,
    [string]$Message
  )

  $body = ConvertTo-Json -InputObject ([pscustomobject]@{ ok = $Ok; message = $Message }) -Compress
  Send-Response -Response $Response -StatusCode $StatusCode -ContentType "application/json; charset=utf-8" -Body $body
}

$staticFiles = @{
  "/" = @{ Name = "index.html"; Type = "text/html; charset=utf-8" }
  "/index.html" = @{ Name = "index.html"; Type = "text/html; charset=utf-8" }
  "/app.js" = @{ Name = "app.js"; Type = "application/javascript; charset=utf-8" }
  "/styles.css" = @{ Name = "styles.css"; Type = "text/css; charset=utf-8" }
  "/bakalari-data.js" = @{ Name = "bakalari-data.js"; Type = "application/javascript; charset=utf-8" }
}

try {
  $listener.Start()
  Write-Host "Classroom app is running at $origin/"
  Write-Host "Press Ctrl+C to stop the local server."

  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $path = $request.Url.AbsolutePath

    if ($path -eq "/api/import") {
      if ($request.HttpMethod -ne "POST") {
        Send-Json -Response $context.Response -StatusCode 405 -Ok $false -Message "Use POST to start an import."
        continue
      }
      if ($request.Headers["Origin"] -ne $origin) {
        Send-Json -Response $context.Response -StatusCode 403 -Ok $false -Message "Import requests must come from this local app."
        continue
      }

      $stdoutPath = [System.IO.Path]::GetTempFileName()
      $stderrPath = [System.IO.Path]::GetTempFileName()
      try {
        $powerShell = Join-Path $PSHOME "powershell.exe"
        $arguments = '-NoProfile -ExecutionPolicy Bypass -File "' + $importScript + '"'
        $process = Start-Process -FilePath $powerShell -ArgumentList $arguments -PassThru -Wait -NoNewWindow `
          -RedirectStandardOutput $stdoutPath -RedirectStandardError $stderrPath
        if ($process.ExitCode -ne 0) {
          $details = Get-Content -Path $stderrPath -Raw -ErrorAction SilentlyContinue
          Write-Host "Bakalari import failed with exit code $($process.ExitCode)." -ForegroundColor Red
          if (-not [string]::IsNullOrWhiteSpace($details)) {
            Write-Host $details -ForegroundColor Red
          }
          Send-Json -Response $context.Response -StatusCode 500 -Ok $false -Message "Import failed. Check the local server window for details."
          continue
        }

        Send-Json -Response $context.Response -StatusCode 200 -Ok $true -Message "Timetable import completed."
      }
      finally {
        Remove-Item -LiteralPath $stdoutPath, $stderrPath -Force -ErrorAction SilentlyContinue
      }
      continue
    }

    if ($request.HttpMethod -ne "GET") {
      Send-Json -Response $context.Response -StatusCode 405 -Ok $false -Message "Only GET requests are supported for page files."
      continue
    }

    if (-not $staticFiles.ContainsKey($path)) {
      Send-Json -Response $context.Response -StatusCode 404 -Ok $false -Message "Not found."
      continue
    }

    $file = $staticFiles[$path]
    $filePath = Join-Path $scriptDirectory $file.Name
    if ($file.Name -eq "bakalari-data.js" -and -not (Test-Path $filePath)) {
      $content = "window.bakalariPeriods = [];`nwindow.bakalariRooms = [];`n"
    }
    elseif (Test-Path $filePath) {
      $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
    }
    else {
      Send-Json -Response $context.Response -StatusCode 404 -Ok $false -Message "Page file not found."
      continue
    }

    Send-Response -Response $context.Response -StatusCode 200 -ContentType $file.Type -Body $content
  }
}
finally {
  if ($listener.IsListening) {
    $listener.Stop()
  }
  $listener.Close()
}
