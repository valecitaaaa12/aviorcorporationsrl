variable "tenancy_ocid" {
  type        = string
  description = "OCID del tenancy de Oracle Cloud"
}

variable "user_ocid" {
  type        = string
  description = "OCID del usuario de OCI con permisos"
}

variable "fingerprint" {
  type        = string
  description = "Fingerprint de la API key"
}

variable "private_key_path" {
  type        = string
  description = "Ruta al archivo de la clave privada de la API"
  default     = "oci_api_key.pem"
}

variable "region" {
  type        = string
  description = "Región de Oracle Cloud"
  default     = "us-ashburn-1"
}

variable "compartment_ocid" {
  type        = string
  description = "OCID del compartment donde se crea la VM"
}

variable "ssh_public_key" {
  type        = string
  description = "Clave pública SSH para acceder a la VM"
}

variable "instance_shape" {
  type        = string
  description = "Shape de la instancia (el pipeline prueba E2.1.Micro/A1.Flex y cae a E3.Flex si no hay capacidad)"
  default     = "VM.Standard.E3.Flex"
}

variable "instance_ocpus" {
  type        = number
  description = "OCPUs para shapes Flex (A1.Flex / E3.Flex / E4.Flex)"
  default     = 1
}

variable "instance_memory_in_gbs" {
  type        = number
  description = "Memoria en GB para shapes Flex (A1.Flex / E3.Flex / E4.Flex)"
  default     = 1
}

variable "availability_domain_index" {
  type        = number
  description = "Índice del Availability Domain a usar (0, 1, 2...)"
  default     = 0
}

variable "vcn_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "public_subnet_cidr" {
  type    = string
  default = "10.0.1.0/24"
}

variable "private_subnet_cidr" {
  type    = string
  default = "10.0.2.0/24"
}

variable "vm_display_name" {
  type    = string
  default = "avior-vm"
}

variable "project_name" {
  type    = string
  default = "avior"
}
