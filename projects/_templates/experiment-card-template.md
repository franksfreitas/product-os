# Experiment Card: [EXP-ID] [Nome do Experimento]

## 1. Hipótese Científica (`ditto_experimentation`)

> **Se** [aplicarmos a alteração X na etapa Y para o público Z],
> **Então** a métrica primária **[Conversão]** subirá **[MDE %]**,
> **Porque** [evidência de dados ou pesquisa que sustenta a causa].

## 2. Desenho Técnico e Amostragem

* **Divisão de Tráfego:** 50% Controle (A) / 50% Variante (B)
* **Tráfego Diário Estimado na Etapa:** [N usuários/dia]
* **Taxa de Conversão Baseline Atual:** [X,X%]
* **MDE (Efeito Mínimo Detectável):** [+% relativo]
* **Duração Mínima Calculada:** [N dias corridos (mín. 1 semana)]

## 3. Critério de Decisão Pós-Teste

* **Rollout 100%:** Se Variante B vencer com `p-value < 0.05` sem
  degradar a métrica de guardrail.
* **Rollback:** Se degradar guardrail ou não atingir significância.
