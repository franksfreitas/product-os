# US-[ID]: [Título Curto e Afirmativo da Funcionalidade]

## 1. Descrição da História (100% Afirmativa)

**Como** [persona/tipo de usuário],
**Quero** [ação clara disponível no produto],
**Para que** [benefício/valor gerado].

### Comportamento Esperado do Sistema

[Descreva de forma direta e afirmativa o que o sistema fará.]

---

## 2. Critérios de Aceite (Gherkin)

* **Cenário 1: Fluxo Principal de Sucesso**
  * **Dado** que o usuário está autenticado na tela X,
  * **Quando** aciona o botão Y preenchendo os campos obrigatórios,
  * **Então** o sistema salva o registro, dispara `evento_sucesso` e
    exibe o estado de confirmação.
* **Cenário 2: Tratamento de Exceção / Erro**
  * **Dado** que a API retorna erro ou timeout,
  * **Quando** o usuário tenta submeter o formulário,
  * **Então** o sistema preserva os dados digitados e exibe o alerta de
    erro padrão do `design-system.md`.
