# Stores a production secret in AWS SSM Parameter Store (encrypted), typed by you, never echoed.
# Usage: .\deploy\aws\set-secret.ps1 BREVO_API_KEY
param([string]$Name = "BREVO_API_KEY", [string]$Profile = "seedrix", [string]$Region = "ap-south-1")

$aws = "C:\Users\Sanji Poobalakumar\AppData\Local\Programs\Amazon\AWSCLIV2\aws.exe"
$secure = Read-Host "Paste the value for $Name and press Enter" -AsSecureString
$plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
if ([string]::IsNullOrWhiteSpace($plain)) { Write-Host "Nothing entered; no change made."; exit 1 }

$tmp = New-TemporaryFile
try {
  Set-Content -Path $tmp -Value $plain -NoNewline -Encoding ascii
  & $aws ssm put-parameter --name "/seedrix/prod/$Name" --type SecureString --overwrite `
    --value "file://$($tmp.FullName)" --profile $Profile --region $Region --query Version --output text | Out-Null
  if ($LASTEXITCODE -eq 0) { Write-Host "Saved /seedrix/prod/$Name in $Region. You can close this tab." }
  else { Write-Host "AWS rejected the change (see the error above)." }
} finally {
  Remove-Item $tmp -Force
  $plain = $null
}
