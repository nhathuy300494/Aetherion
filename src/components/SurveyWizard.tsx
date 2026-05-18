import React, { useState } from 'react';
import { SURVEY_QUESTIONS } from '../data/questions';
import { Language } from '../logic/translations';

interface SurveyWizardProps {
  onComplete: (answers: Record<string, any>) => void;
  onCancel: () => void;
  lang: Language;
}

const SurveyWizard: React.FC<SurveyWizardProps> = ({ onComplete, onCancel, lang }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [customValue, setCustomValue] = useState('');

  const currentQuestion = SURVEY_QUESTIONS[currentIndex];

  const handleNext = () => {
    if (currentIndex < SURVEY_QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCustomValue('');
    } else {
      onComplete(answers);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const updateAnswer = (val: any) => {
    setAnswers({ ...answers, [currentQuestion.id]: val });
  };

  const isNextDisabled = () => {
    const val = answers[currentQuestion.id];
    if (currentQuestion.type === 'number') return val === undefined || val === null;
    if (currentQuestion.type === 'text') return !val || val.trim().length < 2;
    return !val;
  };

  return (
    <div className="card survey-container" style={{ maxWidth: '600px', margin: '2rem auto', padding: '3rem' }}>
      <div className="progress-bar" style={{ marginBottom: '2rem', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ width: `${((currentIndex + 1) / SURVEY_QUESTIONS.length) * 100}%`, height: '100%', background: 'var(--primary)', transition: 'width 0.3s' }}></div>
      </div>
      
      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 'bold' }}>
        {lang === 'en' ? `Phase ${currentQuestion.phase}` : `Giai đoạn ${currentQuestion.phase}`} — {currentIndex + 1}/{SURVEY_QUESTIONS.length}
      </p>
      
      <h2 style={{ marginBottom: '2rem', lineHeight: '1.4' }}>{currentQuestion.text[lang]}</h2>

      <div className="input-group" style={{ marginBottom: '3rem' }}>
        {currentQuestion.type === 'text' && (
          <textarea 
            autoFocus
            value={answers[currentQuestion.id] || ''} 
            onChange={(e) => updateAnswer(e.target.value)}
            placeholder={lang === 'en' ? "Your answer..." : "Câu trả lời của bạn..."}
            style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', minHeight: '120px' }}
          />
        )}

        {currentQuestion.type === 'number' && (
          <input 
            autoFocus
            type="number" 
            value={answers[currentQuestion.id] || ''} 
            onChange={(e) => updateAnswer(parseFloat(e.target.value))}
            placeholder="0"
            style={{ width: '100%', padding: '1rem', fontSize: '1.5rem' }}
          />
        )}

        {currentQuestion.type === 'select' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {currentQuestion.options?.map(opt => (
              <button 
                key={opt.value}
                className={`btn-secondary ${answers[currentQuestion.id] === opt.label[lang] ? 'active' : ''}`}
                onClick={() => updateAnswer(opt.label[lang])}
                style={{ textAlign: 'left', padding: '1rem', background: answers[currentQuestion.id] === opt.label[lang] ? 'var(--primary-light)' : '' }}
              >
                {opt.label[lang]}
              </button>
            ))}
            {currentQuestion.allowOther && (
                <div style={{ marginTop: '0.5rem' }}>
                    <input 
                        type="text" 
                        placeholder={lang === 'en' ? "Other..." : "Khác..."} 
                        value={customValue}
                        onChange={(e) => {
                            setCustomValue(e.target.value);
                            updateAnswer(e.target.value);
                        }}
                        style={{ width: '100%', padding: '1rem' }}
                    />
                </div>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
        <button className="btn-secondary" onClick={currentIndex === 0 ? onCancel : handleBack}>
          {currentIndex === 0 ? (lang === 'en' ? 'Cancel' : 'Hủy') : (lang === 'en' ? 'Back' : 'Quay lại')}
        </button>
        <button 
          disabled={isNextDisabled()}
          onClick={handleNext}
          className="btn-primary"
        >
          {currentIndex === SURVEY_QUESTIONS.length - 1 ? (lang === 'en' ? 'Complete' : 'Hoàn tất') : (lang === 'en' ? 'Continue' : 'Tiếp tục')}
        </button>
      </div>
    </div>
  );
};

export default SurveyWizard;
