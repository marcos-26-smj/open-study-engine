# Open Study Engine

**Um aplicativo de estudo gratuito, calmo e previsível, pensado para pessoas autistas e com TDAH.**

[Abrir o aplicativo](https://marcos-26-smj.github.io/open-study-engine/) · [English](#english)

Muitas plataformas de questões cobram assinatura, enchem a tela de estímulos e usam sequências, rankings e contagem regressiva para prender a atenção. Para quem tem hipersensibilidade sensorial ou dificuldade de iniciar e manter tarefas, isso atrapalha. Este projeto tenta fazer o contrário.

Não há cadastro, propaganda, rastreamento nem servidor. Tudo fica salvo no navegador de quem usa.

## O que ele faz e por quê

| Dificuldade | Como o aplicativo responde |
|---|---|
| Começar a tarefa | Uma sessão pode ter uma única questão |
| Não saber o que vem pela frente | Antes de começar, a tela diz o que vai acontecer |
| Perder o fio depois de uma interrupção | O botão Pausar guarda tudo, e dá para continuar do mesmo ponto outro dia |
| Pensamentos que aparecem no meio do estudo | Um campo guarda a ideia para depois, sem sair da questão |
| Sobrecarga visual | Uma questão por vez, sem animações, com temas claro, suave e escuro |
| Sensibilidade a sons | O som vem desligado, e todo aviso aparece por escrito |
| Ansiedade com desempenho | Sem limite de tempo, sequências ou ranking; o placar vem oculto |
| Cansaço ao ler | Três tamanhos de texto e opção de letras mais espaçadas |
| Lembrar a hora de revisar | O aplicativo agenda a revisão; o que você errou ou chutou volta antes |

Há também blocos de foco de 10, 25, 50 e 75 minutos, ou com a duração que você escolher, e dá para esconder os números do relógio.

## Usar suas próprias questões

Em **Questões**, baixe um modelo, preencha e escolha o arquivo.

- **CSV:** colunas `question`, `option1`, `option2`..., `answer`, `explanation`. Em `answer`, 1 é a primeira alternativa. Aceita vírgula ou ponto e vírgula.
- **JSON:** lista de objetos como o abaixo. Em `answer`, 0 é a primeira alternativa.

```json
[
  {
    "question": "Enunciado",
    "options": ["Alternativa A", "Alternativa B"],
    "answer": 0,
    "explanation": "Por que esta é a certa."
  }
]
```

O conjunto sobre a LGPD serve para treino. Confira sempre o texto vigente da lei.

## Limites

Este aplicativo é uma ferramenta de estudo. Não faz diagnóstico nem substitui acompanhamento profissional. As necessidades variam muito de pessoa para pessoa, então relatos de uso são bem-vindos nas [issues](https://github.com/marcos-26-smj/open-study-engine/issues).

## Rodar no seu computador

```bash
git clone https://github.com/marcos-26-smj/open-study-engine.git
cd open-study-engine
python3 -m http.server
```

Abra `http://localhost:8000`. São apenas HTML, CSS e JavaScript, sem dependências.

## English

A free, calm and predictable study app designed for autistic people and people with ADHD. One question at a time, no time limits, no streaks, no animation, sound off by default. It saves your place, schedules reviews (based on SM-2), includes an optional focus timer and imports your own questions from CSV or JSON. No account and no tracking: everything stays in your browser. The interface is available in Portuguese and English, under Settings (*Ajustes*).

## Licença

[MIT](LICENSE)
