# 📊 Text Analytics API

API completa de análise de texto com estatísticas, frequência de palavras, análise de sentimento, legibilidade e detecção de idioma.

## 🚀 Funcionalidades

- ✅ Estatísticas de texto (palavras, frases, parágrafos)
- ✅ Análise de frequência de palavras
- ✅ Análise de sentimento (positivo, negativo, neutro)
- ✅ Índice de legibilidade (Flesch)
- ✅ Detecção automática de idioma
- ✅ Comparação entre textos
- ✅ Remoção de stopwords
- ✅ Suporte para português e inglês
- ✅ API REST completa

## 📦 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **Natural** - Biblioteca de processamento de linguagem natural
- **Stopword** - Remoção de palavras comuns

## 🛠️ Instalação

```bash
# Clone o repositório
git clone https://github.com/SantanaDev0/text-analytics.git

# Entre no diretório
cd text-analytics

# Instale as dependências
npm install

# Inicie o servidor
npm start
```

## 📚 Endpoints da API

### `POST /api/analyze`
Análise completa de texto

**Body:**
```json
{
  "text": "Seu texto aqui para análise completa",
  "language": "pt"
}
```

**Resposta:**
```json
{
  "success": true,
  "analysis": {
    "stats": {
      "characters": 150,
      "charactersNoSpaces": 125,
      "words": 25,
      "sentences": 3,
      "paragraphs": 1,
      "averages": {
        "wordLength": 5.0,
        "wordsPerSentence": 8.33,
        "sentencesPerParagraph": 3.0
      }
    },
    "frequency": {
      "totalWords": 25,
      "uniqueWords": 20,
      "topWords": [
        { "word": "exemplo", "count": 3 },
        { "word": "texto", "count": 2 }
      ]
    },
    "sentiment": {
      "score": 0.25,
      "classification": "positive",
      "confidence": 25.0,
      "details": {
        "veryPositive": false,
        "veryNegative": false,
        "mixed": false
      }
    },
    "readability": {
      "fleschScore": 65.5,
      "level": "facil",
      "avgWordsPerSentence": 8.33,
      "avgSyllablesPerWord": 2.5
    },
    "language": {
      "language": "pt",
      "confidence": "85.50",
      "name": "Português"
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### `POST /api/stats`
Estatísticas básicas do texto

**Body:**
```json
{
  "text": "Seu texto aqui"
}
```

**Resposta:**
```json
{
  "success": true,
  "stats": {
    "characters": 15,
    "charactersNoSpaces": 12,
    "words": 3,
    "sentences": 1,
    "paragraphs": 1,
    "averages": {
      "wordLength": 4.0,
      "wordsPerSentence": 3.0,
      "sentencesPerParagraph": 1.0
    }
  }
}
```

### `POST /api/frequency`
Análise de frequência de palavras

**Body:**
```json
{
  "text": "Este é um texto de exemplo. Este texto é apenas um exemplo.",
  "language": "pt"
}
```

**Resposta:**
```json
{
  "success": true,
  "frequency": {
    "totalWords": 12,
    "uniqueWords": 6,
    "topWords": [
      { "word": "texto", "count": 2 },
      { "word": "exemplo", "count": 2 }
    ]
  }
}
```

### `POST /api/sentiment`
Análise de sentimento

**Body:**
```json
{
  "text": "Eu estou muito feliz com este produto incrível!",
  "language": "pt"
}
```

**Resposta:**
```json
{
  "success": true,
  "sentiment": {
    "score": 0.8,
    "classification": "positive",
    "confidence": 80.0,
    "details": {
      "veryPositive": true,
      "veryNegative": false,
      "mixed": false
    }
  }
}
```

**Classificações:**
- `positive` - Sentimento positivo (score > 0.1)
- `negative` - Sentimento negativo (score < -0.1)
- `neutral` - Sentimento neutro (-0.1 ≤ score ≤ 0.1)

### `POST /api/readability`
Índice de legibilidade

**Body:**
```json
{
  "text": "Este é um texto simples e fácil de ler."
}
```

**Resposta:**
```json
{
  "success": true,
  "readability": {
    "fleschScore": 75.5,
    "level": "facil",
    "avgWordsPerSentence": 8.0,
    "avgSyllablesPerWord": 2.3
  }
}
```

**Níveis de legibilidade:**
- `muito_facil` - Flesch ≥ 80 (5ª série)
- `facil` - Flesch ≥ 60 (6ª a 8ª série)
- `medio` - Flesch ≥ 40 (Ensino médio)
- `dificil` - Flesch ≥ 20 (Universitário)
- `muito_dificil` - Flesch < 20 (Pós-graduação)

### `POST /api/language`
Detectar idioma do texto

**Body:**
```json
{
  "text": "This is a text in English"
}
```

**Resposta:**
```json
{
  "success": true,
  "language": {
    "language": "en",
    "confidence": "92.30",
    "name": "English"
  }
}
```

### `POST /api/compare`
Comparar dois textos

**Body:**
```json
{
  "text1": "Este é o primeiro texto para comparação",
  "text2": "Este é o segundo texto diferente"
}
```

**Resposta:**
```json
{
  "success": true,
  "comparison": {
    "text1": {
      "stats": {...},
      "sentiment": {...}
    },
    "text2": {
      "stats": {...},
      "sentiment": {...}
    },
    "similarity": {
      "percentage": 35.5,
      "commonWords": 5,
      "interpretation": "média"
    },
    "differences": {
      "wordsDiff": 2,
      "sentimentDiff": 0.1
    }
  }
}
```

## 🎯 Exemplos de Uso

### JavaScript (Fetch)
```javascript
// Análise completa
fetch('http://localhost:3000/api/analyze', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    text: 'Este é um texto maravilhoso para análise!',
    language: 'pt'
  })
})
.then(res => res.json())
.then(data => console.log(data.analysis));

// Análise de sentimento
fetch('http://localhost:3000/api/sentiment', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    text: 'Adorei este produto!'
  })
})
.then(res => res.json())
.then(data => {
  console.log('Sentimento:', data.sentiment.classification);
  console.log('Score:', data.sentiment.score);
});
```

### Python
```python
import requests

# Análise de texto
response = requests.post('http://localhost:3000/api/analyze', 
  json={
    'text': 'Texto para análise',
    'language': 'pt'
  }
)

result = response.json()
print('Palavras:', result['analysis']['stats']['words'])
print('Sentimento:', result['analysis']['sentiment']['classification'])
```

### cURL
```bash
# Análise completa
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Este é um texto incrível para análise!",
    "language": "pt"
  }'

# Estatísticas
curl -X POST http://localhost:3000/api/stats \
  -H "Content-Type: application/json" \
  -d '{"text": "Olá mundo!"}'

# Sentimento
curl -X POST http://localhost:3000/api/sentiment \
  -H "Content-Type: application/json" \
  -d '{"text": "Estou muito feliz hoje!"}'
```

## 📱 Casos de Uso

### 1. Análise de Reviews de Produtos
```javascript
const review = "Produto excelente, superou minhas expectativas!";
const sentiment = await analyzeSentiment(review);
// sentiment.classification: "positive"
```

### 2. Verificação de Legibilidade
```javascript
const article = "Seu artigo aqui...";
const readability = await analyzeReadability(article);
// readability.level: "facil"
```

### 3. Contador de Palavras
```javascript
const essay = "Sua redação aqui...";
const stats = await analyzeStats(essay);
// stats.words: 250
```

### 4. Comparação de Textos
```javascript
const original = "Texto original";
const plagiarism = "Texto suspeito";
const comparison = await compareTexts(original, plagiarism);
// comparison.similarity.percentage: 85.5
```

### 5. Análise de Feedback
```javascript
const feedback = "O atendimento foi péssimo e demorado.";
const sentiment = await analyzeSentiment(feedback);
// sentiment.classification: "negative"
```

## 🔬 Algoritmos Utilizados

### Análise de Sentimento
- Baseado no dicionário AFINN
- Score de -5 (muito negativo) a +5 (muito positivo)
- Tokenização e stemming para melhor precisão

### Legibilidade (Índice Flesch)
```
Score = 206.835 - (1.015 × palavras/frases) - (84.6 × sílabas/palavras)
```

### Frequência de Palavras
- Tokenização de texto
- Remoção de stopwords
- Contagem e ordenação por frequência

### Detecção de Idioma
- Análise de palavras comuns (stopwords)
- Comparação entre português e inglês
- Cálculo de confiança

## 📊 Limitações

- Textos muito curtos (<10 palavras) podem ter análises imprecisas
- Análise de sentimento funciona melhor em português e inglês
- Não detecta sarcasmo ou ironia
- Limite de 10MB por requisição

## 🚀 Melhorias Futuras

- [ ] Suporte para mais idiomas
- [ ] Análise de entidades nomeadas (NER)
- [ ] Classificação de tópicos
- [ ] Extração de palavras-chave
- [ ] Detecção de plágio
- [ ] Análise de tom (formal, informal)
- [ ] Correção ortográfica
- [ ] Resumo automático de texto

## 📄 Licença

MIT

## 👨‍💻 Autor

Desenvolvido por SantanaDev

---

⭐ Se este projeto foi útil, considere dar uma estrela!
