# Fix all placeholder page files with literal \n characters
$template = @"
export default function PlaceholderPage() {
  return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-black">Coming Soon</h1>
        <p className="text-muted-foreground">This feature is under development</p>
      </div>
    </div>
  );
}
"@

$files = @(
    "src\app\(dashboard)\dashboard\catalog\brands\page.tsx",
    "src\app\(dashboard)\dashboard\catalog\categories\page.tsx",
    "src\app\(dashboard)\dashboard\catalog\page.tsx",
    "src\app\(dashboard)\dashboard\catalog\pricing\page.tsx",
    "src\app\(dashboard)\dashboard\catalog\units\page.tsx",
    "src\app\(dashboard)\dashboard\customers\loyalty\page.tsx",
    "src\app\(dashboard)\dashboard\finance\cashbook\page.tsx",
    "src\app\(dashboard)\dashboard\finance\income\page.tsx",
    "src\app\(dashboard)\dashboard\finance\page.tsx",
    "src\app\(dashboard)\dashboard\finance\payout\page.tsx",
    "src\app\(dashboard)\dashboard\help\docs\page.tsx",
    "src\app\(dashboard)\dashboard\help\page.tsx",
    "src\app\(dashboard)\dashboard\help\support\page.tsx",
    "src\app\(dashboard)\dashboard\integrations\whatsapp\page.tsx",
    "src\app\(dashboard)\dashboard\inventory\stock-adjustments\page.tsx",
    "src\app\(dashboard)\dashboard\inventory\stock-alerts\page.tsx",
    "src\app\(dashboard)\dashboard\inventory\stock-history\page.tsx",
    "src\app\(dashboard)\dashboard\inventory\stock-transfer\page.tsx",
    "src\app\(dashboard)\dashboard\pos\history\page.tsx",
    "src\app\(dashboard)\dashboard\pos\holds\page.tsx",
    "src\app\(dashboard)\dashboard\purchases\page.tsx",
    "src\app\(dashboard)\dashboard\purchases\payments\page.tsx",
    "src\app\(dashboard)\dashboard\reports\customers\page.tsx",
    "src\app\(dashboard)\dashboard\reports\inventory\page.tsx",
    "src\app\(dashboard)\dashboard\reports\profit\page.tsx",
    "src\app\(dashboard)\dashboard\reports\sales\page.tsx",
    "src\app\(dashboard)\dashboard\reports\tax\page.tsx",
    "src\app\(dashboard)\dashboard\sales\credit-notes\page.tsx",
    "src\app\(dashboard)\dashboard\sales\delivery\page.tsx",
    "src\app\(dashboard)\dashboard\sales\page.tsx",
    "src\app\(dashboard)\dashboard\sales\returns\page.tsx",
    "src\app\(dashboard)\dashboard\settings\backup\page.tsx",
    "src\app\(dashboard)\dashboard\settings\invoice-template\page.tsx",
    "src\app\(dashboard)\dashboard\settings\roles\page.tsx",
    "src\app\(dashboard)\dashboard\subscription\billing-history\page.tsx",
    "src\app\(public)\forgot-password\page.tsx",
    "src\app\(public)\reset-password\page.tsx",
    "src\app\(saas-admin)\saas-admin\coupons\page.tsx",
    "src\app\(saas-admin)\saas-admin\feature-flags\page.tsx",
    "src\app\(saas-admin)\saas-admin\tenants\page.tsx"
)

foreach ($file in $files) {
    $fullPath = Join-Path $PSScriptRoot $file
    if (Test-Path $fullPath) {
        Set-Content -Path $fullPath -Value $template -NoNewline
        Write-Host "Fixed: $file"
    }
}

Write-Host "`nAll placeholder pages fixed!"
