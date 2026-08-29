variable "subscription_id" {
  type        = string
  description = "Azure subscription id where storage resources are managed."
}

variable "resource_group_name" {
  type        = string
  description = "Resource group containing the storage account."
}

variable "location" {
  type        = string
  description = "Azure region for storage account."
}

variable "storage_account_name" {
  type        = string
  description = "Storage account name (3-24 lowercase letters/numbers)."
}

variable "container_name" {
  type        = string
  description = "Blob container name."
}

variable "account_tier" {
  type        = string
  description = "Storage account tier."
  default     = "Standard"
}

variable "account_replication_type" {
  type        = string
  description = "Storage account replication type."
  default     = "LRS"
}

variable "public_network_access_enabled" {
  type        = bool
  description = "Whether public network access is enabled for the storage account."
  default     = false
}

variable "tags" {
  type        = map(string)
  description = "Resource tags."
  default     = {}
}
