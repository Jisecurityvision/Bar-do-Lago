BAR DO LAGO - Versao Profissional (Frontend)
------------------------------------------------

O pacote contem um aplicativo frontend que funciona 100% em navegador, usando localStorage para persistencia.
Funcionalidades inclusas:
- Gerenciamento de funcionarios (nome, PIN, role)
- Autenticacao simples por PIN
- Gerenciamento de produtos com alerta de estoque baixo (threshold)
- Registro de entradas e vendas (vendas atreladas a funcionario)
- Desfazer ultima venda
- Exportar/Importar JSON e Exportar CSV das vendas
- Design responsivo, tema escuro, botoes verdes (cor baseada no brasao enviado)

Arquivo do brasao incorporado do usuario: path local original: /mnt/data/bar do lago 2.jpg
No projeto, o brasao esta em assets/crest.jpg

Deploy:
- Extraia os arquivos no repositório e habilite GitHub Pages na branch main (root).
- Tudo roda como site statico.

OBS:
- Dados sensiveis (PINs) estao em localStorage sem criptografia. Para uso em producao, reforce a seguranca com backend e autenticao real.
- Caso queira, eu posso criar backend em Node/Flask com SQLite para armazenar dados e autenticar usuarios com seguranca.
