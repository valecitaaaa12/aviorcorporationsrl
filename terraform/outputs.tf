output "public_ip" {
  description = "IP pública de la VM"
  value       = oci_core_instance.avior.public_ip
}

output "instance_id" {
  description = "OCID de la instancia"
  value       = oci_core_instance.avior.id
}

output "instance_shape" {
  description = "Shape actual de la instancia"
  value       = oci_core_instance.avior.shape
}

output "instance_ocpus" {
  description = "OCPUs configuradas para la instancia"
  value       = var.instance_ocpus
}

output "instance_memory_in_gbs" {
  description = "Memoria configurada para la instancia"
  value       = var.instance_memory_in_gbs
}

output "vcn_id" {
  value = oci_core_vcn.avior.id
}

output "public_subnet_id" {
  value = oci_core_subnet.public.id
}

output "private_subnet_id" {
  value = oci_core_subnet.private.id
}

output "ssh_command" {
  description = "Comando SSH para conectarse a la VM"
  value       = "ssh -i ${var.private_key_path} ubuntu@${oci_core_instance.avior.public_ip}"
}
