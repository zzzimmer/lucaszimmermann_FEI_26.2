function iniciarAreaAdministrativa() {
  const administrador = exigirAdmin();
  if (administrador === null) {
    return;
  }
  iniciarRelatorioDeClientes();
  iniciarRelatorioDeCompras();
}

iniciarAreaAdministrativa();
