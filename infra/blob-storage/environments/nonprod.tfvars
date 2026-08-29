# MY_NEW_BRAND: Seller Azure identifiers were removed; set values for your own subscription before Terraform can run.
subscription_id                = ""
resource_group_name            = "REPLACE_WITH_YOUR_RESOURCE_GROUP"
location                       = "westus3"
storage_account_name           = "replacewithyourstorage"
container_name                 = "livekit-recordings"
account_tier                   = "Standard"
account_replication_type       = "LRS"
public_network_access_enabled  = false

tags = {
  environment = "nonprod"
  project     = "MY_NEW_BRAND"
  managed_by  = "terraform"
}
