param(
  [string]$Message = "Update StudyHub"
)

Set-Location $PSScriptRoot
git add -A
$status = git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
  Write-Host "Khong co thay doi nao de push." -ForegroundColor Yellow
} else {
  git commit -m $Message
  git push origin main
  Write-Host "Da day ban moi len GitHub! Cho khoang 20-30s de trang web cap nhat:" -ForegroundColor Green
}
Write-Host "https://ledinhquockhanh2007.github.io/uet-studyhub/" -ForegroundColor Cyan
