import { useState, useEffect } from 'react'
import { quizQuestions } from '../data/quiz'
import './Quiz.css'

function Quiz({ user }) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [score, setScore] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [answers, setAnswers] = useState([])
  const [quizStarted, setQuizStarted] = useState(false)

  const startQuiz = () => {
    setQuizStarted(true)
    setCurrentQuestion(0)
    setScore(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setAnswers([])
  }

  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswer(answerIndex)
  }

  const handleNext = () => {
    if (selectedAnswer === null) return

    const isCorrect = selectedAnswer === quizQuestions[currentQuestion].correctAnswer
    const newScore = isCorrect ? score + 1 : score
    
    setAnswers([...answers, {
      questionId: quizQuestions[currentQuestion].id,
      selectedAnswer,
      correctAnswer: quizQuestions[currentQuestion].correctAnswer,
      isCorrect
    }])
    
    setScore(newScore)

    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
    } else {
      setShowResult(true)
      saveQuizScore(newScore)
    }
  }

  const saveQuizScore = (finalScore) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const userIndex = users.findIndex(u => u.id === user.id)
    
    if (userIndex !== -1) {
      if (!users[userIndex].quizScores) users[userIndex].quizScores = []
      
      users[userIndex].quizScores.push({
        score: finalScore,
        totalQuestions: quizQuestions.length,
        date: new Date().toISOString().split('T')[0],
        percentage: Math.round((finalScore / quizQuestions.length) * 100)
      })
      
      localStorage.setItem('users', JSON.stringify(users))
    }
  }

  const getScoreMessage = () => {
    const percentage = Math.round((score / quizQuestions.length) * 100)
    if (percentage >= 90) return 'Outstanding! You are a true heritage expert! 🏆'
    if (percentage >= 70) return 'Great job! You have excellent knowledge of Indian heritage! 🌟'
    if (percentage >= 50) return 'Good effort! Keep learning about India\'s rich culture! 👍'
    return 'Keep exploring! There\'s so much more to discover! 📚'
  }

  if (!quizStarted) {
    return (
      <div className="quiz-page">
        <div className="quiz-container">
          <div className="quiz-intro">
            <h1>🧠 Indian Heritage Quiz</h1>
            <p>Test your knowledge about Indian history, famous dynasties, and art forms found in museums across India.</p>
            <div className="quiz-info">
              <p><strong>Total Questions:</strong> {quizQuestions.length}</p>
              <p><strong>Topics:</strong> Ancient civilizations, dynasties, art forms, and historical artifacts</p>
            </div>
            <button onClick={startQuiz} className="start-quiz-btn">Start Quiz</button>
          </div>
        </div>
      </div>
    )
  }

  if (showResult) {
    const percentage = Math.round((score / quizQuestions.length) * 100)
    return (
      <div className="quiz-page">
        <div className="quiz-container">
          <div className="quiz-result">
            <h1>Quiz Complete! 🎉</h1>
            <div className="score-display">
              <div className="score-circle">
                <div className="score-number">{score}</div>
                <div className="score-total">/{quizQuestions.length}</div>
              </div>
              <div className="score-percentage">{percentage}%</div>
            </div>
            <p className="score-message">{getScoreMessage()}</p>
            
            <div className="answers-review">
              <h2>Review Your Answers</h2>
              {answers.map((answer, index) => {
                const question = quizQuestions.find(q => q.id === answer.questionId)
                return (
                  <div key={index} className={`answer-item ${answer.isCorrect ? 'correct' : 'incorrect'}`}>
                    <div className="answer-header">
                      <span className="question-number">Q{index + 1}</span>
                      <span className="answer-status">
                        {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    </div>
                    <p className="answer-question">{question.question}</p>
                    <div className="answer-details">
                      <p><strong>Your Answer:</strong> {question.options[answer.selectedAnswer]}</p>
                      {!answer.isCorrect && (
                        <p><strong>Correct Answer:</strong> {question.options[answer.correctAnswer]}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <button onClick={startQuiz} className="retry-quiz-btn">Take Quiz Again</button>
          </div>
        </div>
      </div>
    )
  }

  const question = quizQuestions[currentQuestion]

  return (
    <div className="quiz-page">
      <div className="quiz-container">
        <div className="quiz-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
            ></div>
          </div>
          <p className="progress-text">Question {currentQuestion + 1} of {quizQuestions.length}</p>
        </div>

        <div className="question-card">
          <h2 className="question-text">{question.question}</h2>
          
          <div className="options-list">
            {question.options.map((option, index) => (
              <button
                key={index}
                className={`option-btn ${selectedAnswer === index ? 'selected' : ''}`}
                onClick={() => handleAnswerSelect(index)}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={selectedAnswer === null}
            className="next-btn"
          >
            {currentQuestion === quizQuestions.length - 1 ? 'Finish Quiz' : 'Next Question'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Quiz


