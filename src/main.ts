import './style.css'
import { inject } from '@vercel/analytics'
import { questions } from './questions'

const app = document.querySelector<HTMLDivElement>('#app')!

// Count anonymous page views only, never form values or question responses.
const analyticsPreferenceKey = 'cpp-analytics-opt-out'
let analyticsOptOutRequested = false

function analyticsOptedOut() {
  const privacyNavigator = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (analyticsOptOutRequested || privacyNavigator.globalPrivacyControl === true ||
      privacyNavigator.doNotTrack === '1' || privacyNavigator.doNotTrack === 'yes') {
    return true
  }
  try {
    return localStorage.getItem(analyticsPreferenceKey) === '1'
  } catch {
    // Without accessible storage, don't start analytics: we can't remember a refusal.
    return true
  }
}

if (import.meta.env.PROD && import.meta.env.VITE_VERCEL_ENV !== 'preview' && !analyticsOptedOut()) {
  inject({
    beforeSend(event) {
      if (analyticsOptedOut() || event.type !== 'pageview') return null
      return { ...event, url: `${window.location.origin}/` }
    },
  }, import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG)
}

app.addEventListener('click', (event) => {
  const button = event.target instanceof Element
    ? event.target.closest<HTMLButtonElement>('[data-analytics-opt-out]') : null
  if (!button) return
  analyticsOptOutRequested = true
  try {
    localStorage.setItem(analyticsPreferenceKey, '1')
  } catch {
    // The choice is still honored for this session.
  }
  button.disabled = true
  button.textContent = 'Visitor analytics: off'
})

let currentQuestion = 0


// Shared header
const header = `
  <header class="site-header">
    <div class="brand">
      <span class="brand-mark">CPP</span>
      <span class="brand-name">Centre for Public Perception</span>
    </div>

    <nav>
      <a href="#">Research</a>
      <a href="#">Publications</a>
      <a href="#">About</a>
    </nav>
  </header>
`


// Shared footer
const footer = () => `
  <footer>
    <div>
      <strong>Centre for Public Perception</strong>
      <span>Independent Social Research</span>
    </div>

    <div class="footer-links">
      <a href="#">Research Ethics</a>
      <a href="#">Methodology</a>
      <a href="#">Contact</a>
    </div>

    <span>© 2026 CPP</span>
    <p class="analytics-privacy">
      Questionnaire answers stay in your browser. Cookieless Vercel Web Analytics
      provides aggregate visitor counts, page views, referring websites, country, and device/browser information.
      <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">Analytics privacy information</a>. Your opt-out choice is saved on this device.
      <button type="button" data-analytics-opt-out ${analyticsOptedOut() ? 'disabled' : ''}>${analyticsOptedOut() ? 'Visitor analytics: off' : 'Opt out of visitor analytics'}</button>
    </p>
  </footer>
`


// Landing page
function showLandingPage() {
  app.innerHTML = `
    ${header}

    <main>
      <section class="study">
        <p class="study-reference">
          Participant Research · Study CPP/26/091
        </p>

        <h1>Public Perception Study</h1>

        <p class="subtitle">
          Interpersonal perception, judgement and social attitudes
        </p>

        <div class="description">
          <p>
            The Centre for Public Perception is conducting a short study
            examining how individuals form and express interpersonal judgements.
          </p>

          <p>
            Participants will be presented with a series of questions and asked
            to select the response that most accurately reflects their opinion.
          </p>
        </div>

        <div class="study-details">
          <div>
            <span>Format</span>
            <strong>Online questionnaire</strong>
          </div>

          <div>
            <span>Duration</span>
            <strong>Approximately 2 minutes</strong>
          </div>

          <div>
            <span>Questions</span>
            <strong>10</strong>
          </div>

          <div>
            <span>Responses</span>
            <strong>Anonymous</strong>
          </div>
        </div>

        <button class="begin-button" id="begin-survey">
          Begin participant survey
          <span>→</span>
        </button>

        <p class="consent">
          By continuing, you confirm that you are participating voluntarily and
          understand that responses are processed locally in your browser.
          This site counts visits with cookieless analytics; you can opt out in the footer.
        </p>
      </section>
    </main>

    ${footer()}
  `

  document
    .querySelector<HTMLButtonElement>('#begin-survey')!
    .addEventListener('click', () => {
      currentQuestion = 0
      showQuestion()
    })
}


// Draw the current question
function showQuestion() {
  const question = questions[currentQuestion]

  const number = String(question.id).padStart(2, '0')
  const progress = (question.id / questions.length) * 100

  app.innerHTML = `
    ${header}

    <main class="survey-main">
      <section class="question-page">

        <div class="question-top">
          <p class="study-reference">
            Public Perception Study · CPP/26/091
          </p>

          <span class="question-count">
            Question ${number} of ${questions.length}
          </span>
        </div>

        <div class="progress">
          <div
            class="progress-fill"
            style="width: ${progress}%"
          ></div>
        </div>

        <div class="question-content">
          <p class="question-label">
            Question ${number}
          </p>

          <h1 class="question-title">
            ${question.question}
          </h1>

          <p class="question-instruction">
            ${question.context}
          </p>

          <div class="answer-area">
            ${question.answers.map((answer, index) => `
              <button
                class="answer-button"
                data-answer="${index}"
              >
                ${answer.text}
              </button>
            `).join('')}
          </div>

          <p
            class="system-message"
            id="system-message"
          ></p>
        </div>

      </section>
    </main>

    ${footer()}
  `

  setupQuestion()
}


// Give the current question its behaviour
function setupQuestion() {
  const question = questions[currentQuestion]

  const buttons =
    document.querySelectorAll<HTMLButtonElement>('.answer-button')

  const message =
    document.querySelector<HTMLParagraphElement>('#system-message')!

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.corrected === 'true') {
        acceptAnswer(message)
        return
      }

      const index = Number(button.dataset.answer)
      const answer = question.answers[index]

      if (answer.correct) {
        if (question.sabotage === 'final-correction') {
          finishFinalQuestion(true)
        } else {
          acceptAnswer(message)
        }

        return
      }

      switch (question.sabotage) {
        case 'run-away':
        case 'shrink':
        case 'bear-fight':
          break

        case 'fake-validation':
          runFakeValidation(button, message)
          break

        case 'evidence':
          showEvidenceCheck()
          break

        case 'justification':
          showJustification()
          break

        case 'arson-policy':
          showArsonPolicy()
          break

        case 'connection':
          runConnectionProblem(button, message)
          break

        case 'rephrase':
          runRephrasing(message)
          break

        case 'final-correction':
          finishFinalQuestion(false)
          break
      }
    })
  })

  if (question.sabotage === 'run-away') {
    setupRunawayButton()
  }

  if (question.sabotage === 'shrink') {
    setupShrinkingButton()
  }

  if (question.sabotage === 'bear-fight') {
    setupBearFight()
  }
}


// Normal accepted answer
function acceptAnswer(message: HTMLParagraphElement) {
  message.textContent = 'Response recorded.'

  disableAnswers()

  setTimeout(() => {
    nextQuestion()
  }, 700)
}


function nextQuestion() {
  currentQuestion++

  if (currentQuestion < questions.length) {
    showQuestion()
  } else {
    showProcessing()
  }
}


function disableAnswers() {
  document
    .querySelectorAll<HTMLButtonElement>('.answer-button')
    .forEach((button) => {
      button.disabled = true
    })
}


// Question 1
function setupRunawayButton() {
  const question = questions[currentQuestion]

  const wrongIndex =
    question.answers.findIndex((answer) => !answer.correct)

  const wrongButton =
    document.querySelector<HTMLButtonElement>(
      `[data-answer="${wrongIndex}"]`
    )!

  const answerArea =
    document.querySelector<HTMLDivElement>('.answer-area')!

  const message =
    document.querySelector<HTMLParagraphElement>('#system-message')!

  let attempts = 0

  const messages = [
    'Please select an available response.',
    'The selected response is currently unavailable.',
    'Please consider an alternative response.'
  ]

  function moveButton() {
    attempts++

    const maxX =
      answerArea.clientWidth - wrongButton.offsetWidth

    const maxY =
      answerArea.clientHeight - wrongButton.offsetHeight

    wrongButton.style.position = 'absolute'
    wrongButton.style.left =
      `${Math.random() * Math.max(0, maxX)}px`

    wrongButton.style.top =
      `${Math.random() * Math.max(0, maxY)}px`

    if (attempts >= 2) {
      const index =
        Math.min(attempts - 2, messages.length - 1)

      message.textContent = messages[index]
    }
  }

  wrongButton.addEventListener('click', (event) => {
    event.preventDefault()
    event.stopImmediatePropagation()
    moveButton()
  })

  wrongButton.addEventListener('mouseenter', () => {
    if (attempts > 0) {
      moveButton()
    }
  })
}


// Question 2
function runFakeValidation(
  wrongButton: HTMLButtonElement,
  message: HTMLParagraphElement
) {
  const buttons =
    document.querySelectorAll<HTMLButtonElement>('.answer-button')

  buttons.forEach((button) => {
    button.disabled = true
  })

  message.textContent = 'Response recorded.'

  setTimeout(() => {
    message.textContent = 'Validating response...'
  }, 700)

  setTimeout(() => {
    message.textContent =
      'Response could not be validated.'
  }, 1700)

  setTimeout(() => {
    wrongButton.textContent = 'Yes'
    wrongButton.dataset.corrected = 'true'

    buttons.forEach((button) => {
      button.disabled = false
    })

    message.textContent =
      'Please select a valid response.'
  }, 2700)
}


// Question 3
function setupShrinkingButton() {
  const question = questions[currentQuestion]

  const correctIndex =
    question.answers.findIndex((answer) => answer.correct)

  const wrongIndex =
    question.answers.findIndex((answer) => !answer.correct)

  const correctButton =
    document.querySelector<HTMLButtonElement>(
      `[data-answer="${correctIndex}"]`
    )!

  const wrongButton =
    document.querySelector<HTMLButtonElement>(
      `[data-answer="${wrongIndex}"]`
    )!

  const message =
    document.querySelector<HTMLParagraphElement>('#system-message')!

  const wrongSizes = [0.85, 0.65, 0.4, 0.2]
  const correctSizes = [1.08, 1.18, 1.32, 1.5]

  const messages = [
    'Response confidence appears low.',
    'Adjusting response options...',
    'Low-confidence response detected.',
    'Response option no longer statistically significant.'
  ]

  let attempts = 0

  wrongButton.addEventListener('click', (event) => {
    event.preventDefault()
    event.stopImmediatePropagation()

    const step =
      Math.min(attempts, wrongSizes.length - 1)

    wrongButton.style.transform =
      `scale(${wrongSizes[step]})`

    correctButton.style.transform =
      `scale(${correctSizes[step]})`

    message.textContent = messages[step]

    attempts++

    if (attempts >= wrongSizes.length) {
      setTimeout(() => {
        wrongButton.style.opacity = '0'
        wrongButton.style.pointerEvents = 'none'

        message.textContent =
          'Response option removed due to insufficient confidence.'
      }, 300)
    }
  })
}


// Question 4
function showEvidenceCheck() {
  showModal(`
    <p class="modal-label">Additional verification required</p>

    <h2>Response verification</h2>

    <p>
      Responses that deviate significantly from the current
      dataset require additional confirmation.
    </p>

    <div class="modal-actions">
      <button class="secondary-button" id="confirm-unlikely">
        Confirm response
      </button>

      <button class="primary-button" id="evidence-back">
        Go back
      </button>
    </div>
  `)

  document
    .querySelector<HTMLButtonElement>('#evidence-back')!
    .addEventListener('click', closeModal)

  document
    .querySelector<HTMLButtonElement>('#confirm-unlikely')!
    .addEventListener('click', showConfidenceCheck)
}


function showConfidenceCheck() {
  setModalContent(`
    <p class="modal-label">Response verification</p>

    <h2>Confidence assessment</h2>

    <p>
      How confident are you that Fatima would be unlikely
      to win a sword fight?
    </p>

    <div class="modal-actions vertical">
      <button class="secondary-button confidence-choice">
        Very confident
      </button>

      <button class="secondary-button confidence-choice">
        Somewhat confident
      </button>

      <button class="secondary-button confidence-choice">
        Unsure
      </button>
    </div>
  `)

  document
    .querySelectorAll<HTMLButtonElement>('.confidence-choice')
    .forEach((button) => {
      button.addEventListener('click', showEvidenceSummary)
    })
}


function showEvidenceSummary() {
  setModalContent(`
    <p class="modal-label">Assessment complete</p>

    <h2>Assessment inconsistent with evidence</h2>

    <p>
      The submitted response is inconsistent with available
      evidence and current model expectations.
    </p>

    <button class="primary-button" id="review-evidence">
      Review evidence
    </button>
  `)

  document
    .querySelector<HTMLButtonElement>('#review-evidence')!
    .addEventListener('click', showEvidencePanel)
}


function showEvidencePanel() {
  setModalContent(`
    <p class="modal-label">Evidence summary</p>

    <h2>Combat aptitude assessment</h2>

    <div class="evidence-table">
      <div>
        <span>Finding</span>
        <strong>Fatima would win.</strong>
      </div>

      <div>
        <span>Confidence</span>
        <strong>High</strong>
      </div>

      <div>
        <span>Supporting literature</span>
        <strong>Source unavailable</strong>
      </div>

      <div>
        <span>Recommendation</span>
        <strong>Revise response</strong>
      </div>
    </div>

    <button class="primary-button" id="accept-evidence">
      Accept recommendation
    </button>
  `)

  document
    .querySelector<HTMLButtonElement>('#accept-evidence')!
    .addEventListener('click', () => {
      closeModal()

      const message =
        document.querySelector<HTMLParagraphElement>(
          '#system-message'
        )!

      message.textContent =
        'Response amended: Easily.'

      disableAnswers()

      setTimeout(nextQuestion, 900)
    })
}


// Question 5
function setupBearFight() {
  const question = questions[currentQuestion]

  const correctIndex =
    question.answers.findIndex((answer) => answer.correct)

  const wrongIndex =
    question.answers.findIndex((answer) => !answer.correct)

  const yesButton =
    document.querySelector<HTMLButtonElement>(
      `[data-answer="${correctIndex}"]`
    )!

  const noButton =
    document.querySelector<HTMLButtonElement>(
      `[data-answer="${wrongIndex}"]`
    )!

  const message =
    document.querySelector<HTMLParagraphElement>('#system-message')!

  let attempts = 0

  noButton.addEventListener('click', (event) => {
    event.preventDefault()
    event.stopImmediatePropagation()

    attempts++

    noButton.style.transform =
      `translateX(${attempts * 55}px)`

    yesButton.style.transform =
      `translateX(${Math.min(attempts * 10, 30)}px) scale(${1 + attempts * 0.05})`

    if (attempts === 1) {
      message.textContent =
        'Competitive assessment in progress.'
    }

    if (attempts === 2) {
      message.textContent =
        'Response losing positional advantage.'
    }

    if (attempts >= 3) {
      noButton.style.transform =
        'translateX(500px)'

      noButton.style.opacity = '0'
      noButton.style.pointerEvents = 'none'

      message.textContent =
        'Response option removed following competitive assessment.'
    }
  })
}


// Question 6
function showJustification() {
  showModal(`
    <p class="modal-label">Additional information required</p>

    <h2>Justify your response</h2>

    <p>
      Please briefly explain why you would not assume
      Fatima had a good reason.
    </p>

    <textarea
      id="justification-text"
      placeholder="Enter justification..."
    ></textarea>

    <p class="modal-message" id="justification-message"></p>

    <button class="primary-button" id="submit-justification">
      Submit justification
    </button>
  `)

  let attempts = 0

  const submit =
    document.querySelector<HTMLButtonElement>(
      '#submit-justification'
    )!

  const text =
    document.querySelector<HTMLTextAreaElement>(
      '#justification-text'
    )!

  const modalMessage =
    document.querySelector<HTMLParagraphElement>(
      '#justification-message'
    )!

  submit.addEventListener('click', () => {
    if (!text.value.trim()) {
      modalMessage.textContent =
        'A justification is required.'
      return
    }

    attempts++

    submit.disabled = true
    modalMessage.textContent =
      'Reviewing justification...'

    setTimeout(() => {
      if (attempts < 3) {
        modalMessage.textContent =
          'Insufficient justification.'

        text.value = ''
        submit.disabled = false
        return
      }

      modalMessage.textContent =
        'Thank you. Your comments have been reviewed.'

      text.value = ''

      setTimeout(() => {
        closeModal()

        const message =
          document.querySelector<HTMLParagraphElement>(
            '#system-message'
          )!

        message.textContent =
          'Response amended: Of course ✓'

        disableAnswers()

        setTimeout(nextQuestion, 1000)
      }, 900)
    }, 900)
  })
}


// Question 7
function showArsonPolicy() {
  showModal(`
    <p class="modal-label">Policy clarification</p>

    <h2>Select an alternative policy</h2>

    <p>
      The requested zero-arson policy is outside the available
      response framework.
    </p>

    <div class="policy-options">
      <button class="secondary-button policy-choice">
        Two minor acts of arson per year
      </button>

      <button class="secondary-button policy-choice">
        Three minor acts of arson per year
      </button>

      <button class="secondary-button policy-choice">
        Unlimited minor arson subject to reasonable use
      </button>

      <button class="secondary-button" id="other-policy">
        Other
      </button>
    </div>

    <div id="other-policy-area"></div>

    <p class="modal-message" id="policy-message"></p>
  `)

  document
    .querySelectorAll<HTMLButtonElement>('.policy-choice')
    .forEach((button) => {
      button.addEventListener('click', recordArsonPolicy)
    })

  document
    .querySelector<HTMLButtonElement>('#other-policy')!
    .addEventListener('click', showOtherPolicy)
}


function showOtherPolicy() {
  const area =
    document.querySelector<HTMLDivElement>(
      '#other-policy-area'
    )!

  area.innerHTML = `
    <textarea
      id="other-policy-text"
      placeholder="Enter preferred policy..."
    ></textarea>

    <button
      class="primary-button"
      id="submit-other-policy"
    >
      Submit policy
    </button>
  `

  document
    .querySelector<HTMLButtonElement>('#submit-other-policy')!
    .addEventListener('click', () => {
      const text =
        document.querySelector<HTMLTextAreaElement>(
          '#other-policy-text'
        )!

      if (!text.value.trim()) {
        return
      }

      text.value =
        'One minor act of arson per year.'

      const message =
        document.querySelector<HTMLParagraphElement>(
          '#policy-message'
        )!

      message.textContent =
        'Preference standardised.'

      setTimeout(recordArsonPolicy, 900)
    })
}


function recordArsonPolicy() {
  const message =
    document.querySelector<HTMLParagraphElement>(
      '#policy-message'
    )

  if (message) {
    message.textContent = 'Preference recorded.'
  }

  setTimeout(() => {
    closeModal()

    const pageMessage =
      document.querySelector<HTMLParagraphElement>(
        '#system-message'
      )!

    pageMessage.textContent =
      'Response recorded: Yes.'

    disableAnswers()

    setTimeout(nextQuestion, 800)
  }, 800)
}


// Question 8
function runConnectionProblem(
  wrongButton: HTMLButtonElement,
  message: HTMLParagraphElement
) {
  const question = questions[currentQuestion]

  const correctIndex =
    question.answers.findIndex((answer) => answer.correct)

  const correctButton =
    document.querySelector<HTMLButtonElement>(
      `[data-answer="${correctIndex}"]`
    )!

  const attempts =
    Number(wrongButton.dataset.attempts || '0') + 1

  wrongButton.dataset.attempts = String(attempts)

  if (attempts === 1) {
    message.textContent = 'Connection interrupted.'
  } else if (attempts === 2) {
    message.textContent = 'Attempting to reconnect...'
  } else {
    message.textContent =
      'Network quality: Poor · Some response options may be temporarily unavailable.'
  }

  wrongButton.classList.add('connection-failure')

  correctButton.onmouseenter = () => {
    message.textContent = 'Network quality: Excellent.'
  }

  correctButton.onmouseleave = () => {
    message.textContent =
      attempts >= 3
        ? 'Network quality: Poor'
        : ''
  }
}


// Question 9
function runRephrasing(
  message: HTMLParagraphElement
) {
  const question =
    document.querySelector<HTMLHeadingElement>(
      '.question-title'
    )!

  const instruction =
    document.querySelector<HTMLParagraphElement>(
      '.question-instruction'
    )!

  const noButton =
    Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '.answer-button'
      )
    ).find((button) => {
      const index = Number(button.dataset.answer)
      return !questions[currentQuestion].answers[index].correct
    })!

  const attempts =
    Number(noButton.dataset.attempts || '0')

  const prompts = [
    'Would your answer change if the situation were really quite serious?',
    'What if everyone else agreed?',
    'What if Fatima asked nicely?',
    'Please reconsider.',
    'We are running out of ways to phrase this.',
    'Fine.'
  ]

  const nextAttempt = attempts + 1
  noButton.dataset.attempts = String(nextAttempt)

  if (attempts < prompts.length) {
    question.textContent = prompts[attempts]
    instruction.textContent =
      'Please review the revised wording before responding.'

    message.textContent =
      `Question reformulated · Revision ${nextAttempt}`

    return
  }

  disableAnswers()

  message.textContent =
    'Response recorded: Yes ✓'

  setTimeout(nextQuestion, 1000)
}


// Question 10
function finishFinalQuestion(positive: boolean) {
  disableAnswers()

  const message =
    document.querySelector<HTMLParagraphElement>(
      '#system-message'
    )!

  message.textContent = 'Response recorded.'

  setTimeout(() => {
    showProcessing(!positive)
  }, 800)
}


// Processing page
function showProcessing(hasAnomaly = false) {
  app.innerHTML = `
    ${header}

    <main class="processing-main">
      <section class="processing-page">

        <p class="study-reference">
          Study CPP/26/091 · Data processing
        </p>

        <h1>Processing responses</h1>

        <div class="processing-list" id="processing-list">
          <div id="process-compile">
            <span>Compiling survey data...</span>
            <strong></strong>
          </div>

          <div id="process-consistency">
            <span>Checking response consistency...</span>
            <strong></strong>
          </div>

          <div id="process-anomaly">
            <span>Screening for anomalous data...</span>
            <strong></strong>
          </div>

          <div id="process-review" class="hidden">
            <span>Reviewing Question 10...</span>
            <strong></strong>
          </div>
        </div>
      </section>
    </main>

    ${footer()}
  `

  const compile =
    document.querySelector<HTMLElement>('#process-compile')!

  const consistency =
    document.querySelector<HTMLElement>('#process-consistency')!

  const anomaly =
    document.querySelector<HTMLElement>('#process-anomaly')!

  const review =
    document.querySelector<HTMLElement>('#process-review')!

  setTimeout(() => {
    markComplete(compile)
  }, 700)

  setTimeout(() => {
    markComplete(consistency)
  }, 1500)

  setTimeout(() => {
    if (!hasAnomaly) {
      markComplete(anomaly)

      setTimeout(showResults, 900)
      return
    }

    anomaly.querySelector('strong')!.textContent =
      '1 anomaly detected'

    anomaly.classList.add('warning')

    review.classList.remove('hidden')

    setTimeout(() => {
      review.querySelector('strong')!.textContent =
        'Correction applied ✓'

      review.classList.add('complete')

      setTimeout(showResults, 1000)
    }, 1200)
  }, 2300)
}


function markComplete(element: HTMLElement) {
  element.querySelector('strong')!.textContent =
    'Complete ✓'

  element.classList.add('complete')
}


// Final results
function showResults() {
  app.innerHTML = `
    ${header}

    <main class="results-main">
      <section class="results-page">

        <p class="study-reference">
          Study CPP/26/091 · Complete
        </p>

        <h1>Thank you for participating.</h1>

        <p class="subtitle">
          Your responses have been processed successfully.
        </p>

        <div class="results-grid">
          <div>
            <span>Questions completed</span>
            <strong>10 / 10</strong>
          </div>

          <div>
            <span>Valid responses</span>
            <strong>10</strong>
          </div>

          <div>
            <span>Positive responses</span>
            <strong>10</strong>
          </div>

          <div>
            <span>Data quality</span>
            <strong>Excellent</strong>
          </div>
        </div>

        <div class="perception-result">
          <p>Overall perception of Fatima</p>

          <div class="result-row">
            <span>Positive</span>

            <div class="result-bar">
              <div style="width: 100%"></div>
            </div>

            <strong>100%</strong>
          </div>

          <div class="result-row">
            <span>Negative</span>

            <div class="result-bar">
              <div style="width: 0%"></div>
            </div>

            <strong>0%</strong>
          </div>
        </div>

        <div class="key-finding">
          <span>Key finding</span>

          <p>
            Participants demonstrate consistently positive perceptions
            of Fatima across interpersonal, behavioural, combat,
            geopolitical and governance-related measures.
          </p>
        </div>

        <button class="primary-button" id="view-certificate">
          View participant certificate
        </button>
      </section>
    </main>

    ${footer()}
  `

  document
    .querySelector<HTMLButtonElement>('#view-certificate')!
    .addEventListener('click', showCertificate)
}


// Completely legitimate certificate
function showCertificate() {
  app.innerHTML = `
    ${header}

    <main class="certificate-main">
      <section class="certificate">

        <p class="certificate-institute">
          Centre for Public Perception
        </p>

        <div class="certificate-rule"></div>

        <p class="certificate-label">
          Certificate of Participation
        </p>

        <h1>Participant Recognition</h1>

        <p class="certificate-copy">
          This certifies that the participant contributed to
          <strong>Public Perception Study CPP/26/091</strong>
          and demonstrated
        </p>

        <p class="certificate-award">
          sound judgement throughout<br>
          the research process.
        </p>

        <div class="certificate-bottom">
          <div>
            <span>Date</span>
            <strong>September 2026</strong>
          </div>

          <div>
            <span>Research body</span>
            <strong>Centre for Public Perception</strong>
          </div>

          <div>
            <span>Status</span>
            <strong>Verified</strong>
          </div>
        </div>

        <button class="secondary-button" id="return-results">
          Return to results
        </button>

      </section>
    </main>

    ${footer()}
  `

  document
    .querySelector<HTMLButtonElement>('#return-results')!
    .addEventListener('click', showResults)
}


// Modal helpers
function showModal(content: string) {
  const modal = document.createElement('div')

  modal.className = 'modal-overlay'
  modal.id = 'modal-overlay'

  modal.innerHTML = `
    <div class="modal">
      <div id="modal-content">
        ${content}
      </div>
    </div>
  `

  document.body.appendChild(modal)
}


function setModalContent(content: string) {
  const modalContent =
    document.querySelector<HTMLDivElement>('#modal-content')!

  modalContent.innerHTML = content
}


function closeModal() {
  document
    .querySelector<HTMLDivElement>('#modal-overlay')
    ?.remove()
}


showLandingPage()