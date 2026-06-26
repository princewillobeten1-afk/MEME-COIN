$webhookUrl = 'http://localhost:3000/api/webhook'
$payload = Get-Content .\samples\helius-webhook.json -Raw | ConvertFrom-Json
Invoke-RestMethod -Uri $webhookUrl -Method Post -ContentType 'application/json' -Body ($payload | ConvertTo-Json -Depth 20)
Write-Host "Posted sample event to $webhookUrl"
