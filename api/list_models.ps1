$headers = @{
    "Authorization" = ""
}
try {
    $response = Invoke-RestMethod -Uri "https://api.groq.com/openai/v1/models" -Method Get -Headers $headers
    $response.data | ForEach-Object { $_.id } | Out-File models.txt -Encoding utf8
} catch {
    Write-Host "Error: $($_.Exception.Message)"
}
