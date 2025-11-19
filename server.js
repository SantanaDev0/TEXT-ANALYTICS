const express = require('express');
const cors = require('cors');
const natural = require('natural');
const { removeStopwords, por, eng } = require('stopword');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Inicializar analisadores
const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

// Dicionário de sentimento em português (baseado em AFINN-111 traduzido e adaptado)
const sentimentDictPt = {
  // Palavras muito positivas (+3 a +5)
  'excelente': 5, 'maravilhoso': 5, 'perfeito': 5, 'fantástico': 4, 'ótimo': 4,
  'incrível': 4, 'adorar': 3, 'adoro': 3, 'amor': 3, 'amo': 3, 'feliz': 3,
  'alegre': 3, 'satisfeito': 3, 'agradável': 3, 'bom': 3, 'melhor': 3,
  'boa': 3, 'bonito': 2, 'bonita': 2, 'legal': 2, 'gostar': 2, 'gosto': 2,
  'agradável': 2, 'positivo': 2, 'sucesso': 3, 'vitória': 3, 'ganhar': 2,

  // Palavras muito negativas (-3 a -5)
  'horrível': -5, 'péssimo': -5, 'terrível': -5, 'detestável': -4, 'ruim': -3,
  'má': -3, 'mau': -3, 'odiar': -3, 'odeio': -3, 'ódio': -3, 'odioso': -3,
  'insatisfeito': -3, 'frustrado': -3, 'frustração': -3, 'raiva': -3, 'triste': -3,
  'tristeza': -3, 'infeliz': -3, 'desagradável': -3, 'desagradar': -2, 'chato': -2,
  'difícil': -2, 'problema': -2, 'erro': -2, 'errado': -2, 'falha': -3,
  'falhar': -3, 'pior': -3, 'perder': -2, 'perda': -2, 'negativo': -2,

  // Intensificadores
  'muito': 1.5, 'demais': 1.5, 'extremamente': 2, 'super': 1.5, 'bastante': 1.3,
  'pouco': -0.5, 'menos': -0.5, 'mais': 0.5, 'bem': 0.5,

  // Negações (para inversão)
  'não': -1, 'nunca': -1, 'jamais': -1, 'nenhum': -1, 'nenhuma': -1,
  'sem': -0.5, 'nem': -1
};

// Dicionário de sentimento em inglês (fallback)
const sentimentDictEn = {
  'excellent': 5, 'wonderful': 5, 'perfect': 5, 'fantastic': 4, 'great': 4,
  'amazing': 4, 'love': 3, 'happy': 3, 'good': 3, 'better': 3, 'best': 4,
  'nice': 2, 'like': 2, 'pleasant': 2, 'positive': 2, 'success': 3,

  'horrible': -5, 'terrible': -5, 'awful': -5, 'bad': -3, 'worse': -3,
  'worst': -4, 'hate': -3, 'angry': -3, 'sad': -3, 'unhappy': -3,
  'unpleasant': -3, 'difficult': -2, 'problem': -2, 'error': -2, 'fail': -3,
  'negative': -2,

  'very': 1.5, 'extremely': 2, 'super': 1.5, 'not': -1, 'never': -1, 'no': -1
};

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// ======= FUNÇÕES AUXILIARES =======

function analyzeBasicStats(text) {
  const words = tokenizer.tokenize(text.toLowerCase());
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);
  
  const charCount = text.length;
  const charNoSpaces = text.replace(/\s/g, '').length;
  const wordCount = words.length;
  const sentenceCount = sentences.length;
  const paragraphCount = paragraphs.length;
  
  const avgWordLength = charNoSpaces / wordCount || 0;
  const avgWordsPerSentence = wordCount / sentenceCount || 0;
  const avgSentencesPerParagraph = sentenceCount / paragraphCount || 0;
  
  return {
    characters: charCount,
    charactersNoSpaces: charNoSpaces,
    words: wordCount,
    sentences: sentenceCount,
    paragraphs: paragraphCount,
    averages: {
      wordLength: parseFloat(avgWordLength.toFixed(2)),
      wordsPerSentence: parseFloat(avgWordsPerSentence.toFixed(2)),
      sentencesPerParagraph: parseFloat(avgSentencesPerParagraph.toFixed(2))
    }
  };
}

function analyzeWordFrequency(text, language = 'pt') {
  const words = tokenizer.tokenize(text.toLowerCase());
  
  // Remover stopwords
  const stopwords = language === 'pt' ? por : eng;
  const filtered = removeStopwords(words, stopwords);
  
  // Contar frequência
  const frequency = {};
  filtered.forEach(word => {
    if (word.length > 2) { // Ignorar palavras muito curtas
      frequency[word] = (frequency[word] || 0) + 1;
    }
  });
  
  // Ordenar por frequência
  const sorted = Object.entries(frequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([word, count]) => ({ word, count }));
  
  return {
    totalWords: words.length,
    uniqueWords: Object.keys(frequency).length,
    topWords: sorted
  };
}

function analyzeSentiment(text, language = 'pt') {
  const words = tokenizer.tokenize(text.toLowerCase());
  const dict = language === 'pt' ? sentimentDictPt : sentimentDictEn;

  let totalScore = 0;
  let wordCount = 0;
  let matchedWords = 0;

  // Processar palavras com contexto para negações e intensificadores
  for (let i = 0; i < words.length; i++) {
    const word = words[i];

    if (dict[word] !== undefined) {
      let wordScore = dict[word];

      // Verificar negação antes da palavra
      if (i > 0) {
        const prevWord = words[i - 1];
        const negations = language === 'pt'
          ? ['não', 'nunca', 'jamais', 'nem', 'nenhum', 'nenhuma']
          : ['not', 'never', 'no', 'neither'];

        if (negations.includes(prevWord)) {
          // Inverter score se houver negação
          wordScore = -wordScore * 0.8; // 0.8 para suavizar a inversão
        }

        // Verificar intensificador antes da palavra
        const intensifiers = language === 'pt'
          ? ['muito', 'extremamente', 'super', 'demais', 'bastante']
          : ['very', 'extremely', 'super'];

        if (intensifiers.includes(prevWord)) {
          wordScore = wordScore * 1.5; // Amplificar o sentimento
        }
      }

      totalScore += wordScore;
      matchedWords++;
    }
    wordCount++;
  }

  // Normalizar score baseado no número de palavras analisadas
  let normalizedScore = wordCount > 0 ? totalScore / wordCount : 0;

  // Limitar entre -1 e 1
  normalizedScore = Math.max(-1, Math.min(1, normalizedScore));

  // Classificação
  let classification;
  if (normalizedScore > 0.1) classification = 'positive';
  else if (normalizedScore < -0.1) classification = 'negative';
  else classification = 'neutral';

  // Calcular confiança baseada em:
  // 1. Magnitude do score
  // 2. Proporção de palavras com sentimento encontradas
  const magnitudeConfidence = Math.abs(normalizedScore) * 100;
  const matchRatio = wordCount > 0 ? (matchedWords / wordCount) : 0;
  const confidence = Math.min((magnitudeConfidence * 0.7) + (matchRatio * 100 * 0.3), 100);

  return {
    score: parseFloat(normalizedScore.toFixed(4)),
    classification: classification,
    confidence: parseFloat(confidence.toFixed(1)),
    details: {
      veryPositive: normalizedScore > 0.5,
      veryNegative: normalizedScore < -0.5,
      mixed: Math.abs(normalizedScore) < 0.1
    },
    debug: {
      totalWords: wordCount,
      matchedWords: matchedWords,
      rawScore: totalScore
    }
  };
}

function analyzeReadability(text) {
  const words = tokenizer.tokenize(text);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  const avgWordsPerSentence = words.length / sentences.length || 0;
  const avgSyllables = words.reduce((sum, word) => sum + countSyllables(word), 0) / words.length || 0;
  
  // Índice de Flesch (adaptado para português)
  const fleschScore = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllables);
  
  let level;
  if (fleschScore >= 80) level = 'muito_facil';
  else if (fleschScore >= 60) level = 'facil';
  else if (fleschScore >= 40) level = 'medio';
  else if (fleschScore >= 20) level = 'dificil';
  else level = 'muito_dificil';
  
  return {
    fleschScore: parseFloat(fleschScore.toFixed(2)),
    level: level,
    avgWordsPerSentence: parseFloat(avgWordsPerSentence.toFixed(2)),
    avgSyllablesPerWord: parseFloat(avgSyllables.toFixed(2))
  };
}

function countSyllables(word) {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;
  
  const vowels = 'aeiouáéíóúâêôãõ';
  let count = 0;
  let previousWasVowel = false;
  
  for (let i = 0; i < word.length; i++) {
    const isVowel = vowels.includes(word[i]);
    if (isVowel && !previousWasVowel) {
      count++;
    }
    previousWasVowel = isVowel;
  }
  
  return count || 1;
}

function detectLanguage(text) {
  const portugueseWords = ['de', 'a', 'o', 'que', 'e', 'do', 'da', 'em', 'um', 'para', 'é', 'com', 'não'];
  const englishWords = ['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for'];
  
  const words = tokenizer.tokenize(text.toLowerCase());
  
  const ptCount = words.filter(w => portugueseWords.includes(w)).length;
  const enCount = words.filter(w => englishWords.includes(w)).length;
  
  if (ptCount > enCount) {
    return {
      language: 'pt',
      confidence: (ptCount / (ptCount + enCount) * 100).toFixed(2),
      name: 'Português'
    };
  } else {
    return {
      language: 'en',
      confidence: (enCount / (ptCount + enCount) * 100).toFixed(2),
      name: 'English'
    };
  }
}

// ======= ROTAS =======

app.get('/', (req, res) => {
  res.json({
    message: 'Text Analytics API',
    version: '1.0.0',
    endpoints: {
      'POST /api/analyze': 'Análise completa de texto',
      'POST /api/stats': 'Estatísticas básicas',
      'POST /api/frequency': 'Frequência de palavras',
      'POST /api/sentiment': 'Análise de sentimento',
      'POST /api/readability': 'Índice de legibilidade',
      'POST /api/compare': 'Comparar dois textos',
      'POST /api/language': 'Detectar idioma'
    },
    features: [
      'Contagem de palavras, frases e parágrafos',
      'Análise de frequência de palavras',
      'Análise de sentimento',
      'Índice de legibilidade',
      'Detecção de idioma',
      'Comparação de textos',
      'Remoção de stopwords'
    ]
  });
});

// Análise completa
app.post('/api/analyze', (req, res) => {
  try {
    const { text, language = 'pt' } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: 'Texto é obrigatório' });
    }

    const stats = analyzeBasicStats(text);
    const frequency = analyzeWordFrequency(text, language);
    const sentimentAnalysis = analyzeSentiment(text, language);
    const readability = analyzeReadability(text);
    const languageDetection = detectLanguage(text);

    res.json({
      success: true,
      analysis: {
        stats: stats,
        frequency: frequency,
        sentiment: sentimentAnalysis,
        readability: readability,
        language: languageDetection
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erro ao analisar texto',
      message: error.message 
    });
  }
});

// Estatísticas básicas
app.post('/api/stats', (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Texto é obrigatório' });
    }

    const stats = analyzeBasicStats(text);
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erro ao calcular estatísticas',
      message: error.message 
    });
  }
});

// Frequência de palavras
app.post('/api/frequency', (req, res) => {
  try {
    const { text, language = 'pt' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Texto é obrigatório' });
    }

    const frequency = analyzeWordFrequency(text, language);
    res.json({ success: true, frequency });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erro ao analisar frequência',
      message: error.message 
    });
  }
});

// Análise de sentimento
app.post('/api/sentiment', (req, res) => {
  try {
    const { text, language = 'pt' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Texto é obrigatório' });
    }

    const sentimentAnalysis = analyzeSentiment(text, language);
    res.json({ success: true, sentiment: sentimentAnalysis });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erro ao analisar sentimento',
      message: error.message 
    });
  }
});

// Legibilidade
app.post('/api/readability', (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Texto é obrigatório' });
    }

    const readability = analyzeReadability(text);
    res.json({ success: true, readability });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erro ao calcular legibilidade',
      message: error.message 
    });
  }
});

// Detectar idioma
app.post('/api/language', (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Texto é obrigatório' });
    }

    const language = detectLanguage(text);
    res.json({ success: true, language });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erro ao detectar idioma',
      message: error.message 
    });
  }
});

// Comparar dois textos
app.post('/api/compare', (req, res) => {
  try {
    const { text1, text2 } = req.body;

    if (!text1 || !text2) {
      return res.status(400).json({ error: 'Dois textos são obrigatórios' });
    }

    const stats1 = analyzeBasicStats(text1);
    const stats2 = analyzeBasicStats(text2);
    const sentiment1 = analyzeSentiment(text1);
    const sentiment2 = analyzeSentiment(text2);
    
    // Calcular similaridade simples baseada em palavras comuns
    const words1 = new Set(tokenizer.tokenize(text1.toLowerCase()));
    const words2 = new Set(tokenizer.tokenize(text2.toLowerCase()));
    const commonWords = [...words1].filter(w => words2.has(w));
    const similarity = (commonWords.length / Math.max(words1.size, words2.size) * 100).toFixed(2);

    res.json({
      success: true,
      comparison: {
        text1: {
          stats: stats1,
          sentiment: sentiment1
        },
        text2: {
          stats: stats2,
          sentiment: sentiment2
        },
        similarity: {
          percentage: parseFloat(similarity),
          commonWords: commonWords.length,
          interpretation: parseFloat(similarity) > 50 ? 'alta' : parseFloat(similarity) > 25 ? 'média' : 'baixa'
        },
        differences: {
          wordsDiff: stats2.words - stats1.words,
          sentimentDiff: sentiment2.score - sentiment1.score
        }
      }
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Erro ao comparar textos',
      message: error.message 
    });
  }
});

// ======= INICIALIZAÇÃO =======

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📊 Text Analytics API disponível em http://localhost:${PORT}`);
});
