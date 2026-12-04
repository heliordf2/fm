# Registro administrativo de origem e autorização de streams

`stream-rights.json` é um registro de manutenção do catálogo. Ele fica fora de `public/` e não é enviado ao bundle do visitante. O projeto não possui uma interface administrativa CRUD para o catálogo; este arquivo é a ficha administrativa versionada disponível nesta arquitetura.

## Campos

- `catalogStreamUrl` e `streamHost`: URL atual cadastrada e host para facilitar a identificação do provedor.
- `stationWebsiteUrl`: site institucional já cadastrado; não prova que ele publicou o endpoint.
- `originEvidence`: página documental consultada, tipo de fonte e grau de correspondência com o endpoint cadastrado. `null` significa que ainda não foi verificada.
- `authorizationStatus`: situação documental. Valores possíveis estão em `statusValues` no JSON.
- `authorizationEvidenceUrl` e `authorizationReviewedAt`: preencher somente após obter prova aplicável, como autorização escrita ou termos que permitam o uso específico.
- `authorizationNote`: limite ou ação necessária documentada.

Não altere um status para `authorized` apenas porque o stream responde, usa HTTPS, está no site oficial ou aparece em uma API. Guarde evidência que cubra o uso do player em diretório público e a monetização pretendida. Atualize a ficha após mudança de URL e valide o catálogo com `npm run audit:stream-rights`.
