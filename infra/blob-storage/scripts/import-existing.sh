#!/usr/bin/env bash
set -euo pipefail

TFVARS_FILE="${1:-}"

if [ -z "${TFVARS_FILE}" ] || [ ! -f "${TFVARS_FILE}" ]; then
  echo "Usage: $0 <tfvars-file>"
  exit 1
fi

get_tfvar() {
  local key="$1"
  awk -F= -v key="$key" '
    $1 ~ "^[[:space:]]*" key "[[:space:]]*$" {
      value=$2
      sub(/^[[:space:]]*/, "", value)
      sub(/[[:space:]]*$/, "", value)
      gsub(/^"/, "", value)
      gsub(/"$/, "", value)
      print value
    }
  ' "${TFVARS_FILE}" | tail -n 1
}

SUBSCRIPTION_ID="$(get_tfvar subscription_id)"
RESOURCE_GROUP_NAME="$(get_tfvar resource_group_name)"
STORAGE_ACCOUNT_NAME="$(get_tfvar storage_account_name)"
CONTAINER_NAME="$(get_tfvar container_name)"

if [ -z "${SUBSCRIPTION_ID}" ] || [ -z "${RESOURCE_GROUP_NAME}" ] || [ -z "${STORAGE_ACCOUNT_NAME}" ] || [ -z "${CONTAINER_NAME}" ]; then
  echo "Failed to parse required values from ${TFVARS_FILE}"
  exit 1
fi

echo "Setting Azure subscription for import: ${SUBSCRIPTION_ID}"
az account set --subscription "${SUBSCRIPTION_ID}"

STORAGE_ACCOUNT_ID="/subscriptions/${SUBSCRIPTION_ID}/resourceGroups/${RESOURCE_GROUP_NAME}/providers/Microsoft.Storage/storageAccounts/${STORAGE_ACCOUNT_NAME}"
CONTAINER_ID_ARM="${STORAGE_ACCOUNT_ID}/blobServices/default/containers/${CONTAINER_NAME}"
CONTAINER_ID_URL="https://${STORAGE_ACCOUNT_NAME}.blob.core.windows.net/${CONTAINER_NAME}"
CONTAINER_ID_SHORT="${STORAGE_ACCOUNT_NAME}/${CONTAINER_NAME}"

try_import() {
  local address="$1"
  local id="$2"
  local label="$3"

  if terraform state show "${address}" >/dev/null 2>&1; then
    echo "${label} already in Terraform state."
    return 0
  fi

  echo "Trying to import ${label} ..."
  local output
  if output="$(terraform import -input=false -var-file="${TFVARS_FILE}" "${address}" "${id}" 2>&1)"; then
    echo "Imported ${label}."
    return 0
  fi

  echo "${output}"
  if echo "${output}" | grep -qi "Cannot import non-existent remote object"; then
    echo "${label} does not exist yet; Terraform will create it."
    return 0
  fi

  echo "Failed to import ${label}."
  return 1
}

try_import_container() {
  local address="$1"
  local label="$2"

  if terraform state show "${address}" >/dev/null 2>&1; then
    echo "${label} already in Terraform state."
    return 0
  fi

  local ids=("${CONTAINER_ID_URL}" "${CONTAINER_ID_SHORT}" "${CONTAINER_ID_ARM}")
  local last_error=""

  for id in "${ids[@]}"; do
    echo "Trying to import ${label} with id: ${id}"
    local output
    if output="$(terraform import -input=false -var-file="${TFVARS_FILE}" "${address}" "${id}" 2>&1)"; then
      echo "Imported ${label}."
      return 0
    fi

    echo "${output}"

    if echo "${output}" | grep -qi "Cannot import non-existent remote object"; then
      echo "${label} does not exist yet; Terraform will create it."
      return 0
    fi

    last_error="${output}"
  done

  echo "Failed to import ${label}."
  echo "${last_error}"
  return 1
}

try_import "azurerm_storage_account.this" "${STORAGE_ACCOUNT_ID}" "storage account ${STORAGE_ACCOUNT_NAME}"
try_import_container "azurerm_storage_container.this" "storage container ${CONTAINER_NAME}"
