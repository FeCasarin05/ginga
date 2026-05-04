$port = 8080
$base = "C:\Users\casar\OneDrive\Desktop\aplicativo"

# Tenta pegar o IP da rede local
$ip = (Get-NetIPAddress -InterfaceAlias Wi-Fi -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1).IPAddress
if (!$ip) {
    try {
        $ip = (Test-Connection -ComputerName $env:COMPUTERNAME -Count 1).IPV4Address.IPAddressToString
    } catch {
        $ip = "127.0.0.1"
    }
}

function Create-Listener {
    param($includeExternal)
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:${port}/")
    $l.Prefixes.Add("http://127.0.0.1:${port}/")
    if ($includeExternal -and $ip -and $ip -ne "127.0.0.1") {
        $l.Prefixes.Add("http://${ip}:${port}/")
    }
    return $l
}

$listener = Create-Listener -includeExternal $true
$started = $false

try {
    $listener.Start()
    $started = $true
} catch {
    Write-Host "AVISO: Não foi possível iniciar com acesso externo (IP: ${ip})." -ForegroundColor Yellow
    Write-Host "Isso geralmente ocorre por falta de permissões de ADMINISTRADOR." -ForegroundColor Yellow
    Write-Host "Tentando iniciar apenas para acesso local (localhost)..." -ForegroundColor Cyan
    $listener.Close()
    
    $listener = Create-Listener -includeExternal $false
    try {
        $listener.Start()
        $started = $true
    } catch {
        Write-Host "ERRO CRÍTICO: O servidor não pôde ser iniciado nem localmente." -ForegroundColor Red
        Write-Host "Verifique se a porta ${port} já está em uso." -ForegroundColor Yellow
    }
}

if ($started) {
    Write-Host "------------------------------------------------" -ForegroundColor Cyan
    Write-Host "GINGA! SERVER ONLINE" -ForegroundColor Green
    Write-Host "Computador: http://localhost:${port}/" -ForegroundColor White
    if ($listener.Prefixes -contains "http://${ip}:${port}/") {
        Write-Host "Celular   : http://${ip}:${port}/" -ForegroundColor White -BackgroundColor DarkBlue
    } else {
        Write-Host "Celular   : INDISPONÍVEL (Rode como ADMIN para liberar)" -ForegroundColor Red
    }
    Write-Host "------------------------------------------------" -ForegroundColor Cyan
    Write-Host "Pressione Ctrl+C para encerrar." -ForegroundColor Yellow

    while ($listener.IsListening) {
        try {
            $ctx = $listener.GetContext()
            $req = $ctx.Request
            $res = $ctx.Response

            $urlPath = $req.Url.AbsolutePath.TrimStart("/")
            if ($urlPath -eq "" -or $urlPath -eq "/") { $urlPath = "index.html" }

            $urlPath = [System.Uri]::UnescapeDataString($urlPath)
            $filePath = Join-Path $base $urlPath

            if (Test-Path $filePath -PathType Leaf) {
                $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                $mime = "application/octet-stream"
                if ($ext -eq ".html") { $mime = "text/html; charset=utf-8" }
                elseif ($ext -eq ".css") { $mime = "text/css; charset=utf-8" }
                elseif ($ext -eq ".js") { $mime = "application/javascript; charset=utf-8" }
                elseif ($ext -eq ".png") { $mime = "image/png" }
                elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $mime = "image/jpeg" }
                elseif ($ext -eq ".svg") { $mime = "image/svg+xml" }
                elseif ($ext -eq ".ico") { $mime = "image/x-icon" }
                elseif ($ext -eq ".ttf") { $mime = "font/ttf" }

                $bytes = [System.IO.File]::ReadAllBytes($filePath)
                $res.ContentType = $mime
                $res.ContentLength64 = $bytes.Length
                $res.StatusCode = 200
                Write-Host "200 $urlPath"
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
            } else {
                Write-Host "404 $urlPath" -ForegroundColor Red
                $res.StatusCode = 404
                $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $urlPath")
                $res.ContentLength64 = $msg.Length
                $res.OutputStream.Write($msg, 0, $msg.Length)
            }
            $res.OutputStream.Close()
        } catch {
            # Ignora erros de conexão fechada ou outros menores durante o loop
        }
    }
}
