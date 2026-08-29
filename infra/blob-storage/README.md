# MY_NEW_BRAND Blob Storage Terraform

<!-- MY_NEW_BRAND: Former-owner storage names and deployment links were removed; review these instructions for your own cloud account. -->

This module manages call-recording blob storage for both environments:

- nonprod (`replacewithyourstorage` / `livekit-recordings`)
- prod (`replacewithyourstorage` / `livekit-recordings`)

## Files

- `main.tf`: storage account + container resources
- `environments/nonprod.tfvars`: nonprod values
- `environments/prod.tfvars`: prod values
- `scripts/import-existing.sh`: imports existing resources into state before plan/apply
- `../../azure-pipeline-storage.yaml.disabled`: commented, redacted legacy reference only

## Local usage

```bash
cd infra/blob-storage
terraform init
./scripts/import-existing.sh environments/nonprod.tfvars
terraform plan -var-file=environments/nonprod.tfvars
terraform apply -var-file=environments/nonprod.tfvars
```

For prod, replace `nonprod.tfvars` with `prod.tfvars`.

## Notes

- Import step is important when resources were originally created by CLI.
- Pipeline is separate from the main deploy pipeline to avoid impacting application deployments.
