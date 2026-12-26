param([ValidateSet('start','clear','once')][string]$Mode = 'start')
$ErrorActionPreference = 'Stop'
$secret = $null
$code = 1
try {
    if (!$env:LOCALAPPDATA) { throw 'Missing Windows profile' }
    $folder = Join-Path $env:LOCALAPPDATA 'Suvadu'
    $file = Join-Path $folder 'sarvam.dpapi'
    if ($Mode -eq 'clear') {
        if (Test-Path -LiteralPath $file -PathType Leaf) {
            Remove-Item -LiteralPath $file -ErrorAction Stop
        }
        Write-Host 'No saved Suvadu key remains. Close running servers to end active sessions.'
        exit 0
    }
    Set-Location -LiteralPath $PSScriptRoot
    $env:PORT = '4318'
    if ($Mode -eq 'once') {
        # Force the original in-memory prompt without changing the saved key.
        $env:SARVAM_API_KEY = $null
    } elseif ($env:SARVAM_API_KEY) {
        Write-Host 'Using the existing environment key for this session.'
    } elseif (Test-Path -LiteralPath $file -PathType Leaf) {
        $secret = ConvertTo-SecureString -String ([IO.File]::ReadAllText($file))
        Write-Host 'Using the saved Windows key. To remove it, run Connect.cmd clear.'
    } else {
        Write-Host 'Suvadu can encrypt your Sarvam key under this Windows account (DPAPI).'
        Write-Host 'Only choose this on your own Windows profile. Apps running as you can decrypt it.'
        Write-Host 'Run Connect.cmd clear to forget it, or Connect.cmd once for a temporary session.'
        $choice = Read-Host 'Remember the key on this PC? [y/N]'
        if ($choice -match '^(y|yes)$') {
            Write-Host 'Get your key at https://indus.sarvam.ai/key-management'
            $secret = Read-Host 'Paste the key (hidden), then press Enter' -AsSecureString
            if (!$secret.Length) { throw 'Empty input' }
            # Windows PowerShell without -Key uses DPAPI CurrentUser.
            $encrypted = ConvertFrom-SecureString -SecureString $secret
            [void][IO.Directory]::CreateDirectory($folder)
            [IO.File]::WriteAllText($file, $encrypted)
            Write-Host 'Encrypted key saved. If the key is incorrect, run Connect.cmd clear and retry.'
        }
    }
    if ($secret) {
        $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
        try {
            $env:SARVAM_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr).Trim()
            if (!$env:SARVAM_API_KEY) { throw 'Empty key' }
        } finally {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
        }
    }
    & node launch.js
    $code = $LASTEXITCODE
} catch {
    Write-Host 'Could not complete setup. Check Node 22+ and your Windows profile. For a damaged saved key, run Connect.cmd clear and retry.'
} finally {
    $env:SARVAM_API_KEY = $null
    if ($secret) { $secret.Dispose() }
}
exit $code
