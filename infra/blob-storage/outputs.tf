output "storage_account_name" {
  description = "Managed storage account name."
  value       = azurerm_storage_account.this.name
}

output "recordings_container_name" {
  description = "Managed recordings container name."
  value       = azurerm_storage_container.this.name
}
