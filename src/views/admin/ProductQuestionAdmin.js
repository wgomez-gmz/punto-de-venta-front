import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { answerProductQuestion, getAdminProductQuestions } from '../../services/apiFunctions';

const ProductQuestionAdmin = () => {
  const { token } = useSelector((state) => state.user);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [draftAnswers, setDraftAnswers] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [error, setError] = useState('');

  const loadQuestions = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await getAdminProductQuestions(token, statusFilter ? { status: statusFilter } : {});
      setQuestions(response || []);
    } catch (loadError) {
      setError(loadError.message || 'No fue posible cargar las preguntas.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, token]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleAnswerChange = (questionId, value) => {
    setDraftAnswers((current) => ({
      ...current,
      [questionId]: value,
    }));
  };

  const handleSubmitAnswer = async (questionId) => {
    const answer = (draftAnswers[questionId] || '').trim();
    if (!answer) {
      setError('Debes escribir una respuesta antes de guardar.');
      return;
    }

    try {
      setSubmittingId(questionId);
      setError('');
      await answerProductQuestion(questionId, { answer }, token);
      await loadQuestions();
    } catch (submitError) {
      setError(submitError.message || 'No fue posible responder la pregunta.');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Preguntas de productos</h2>
          <p className="text-muted mb-0">Responde dudas de clientes para enriquecer la ficha del producto y mejorar conversion.</p>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label fw-bold">Estado</label>
              <select className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">Todas</option>
                <option value="pending">Pendientes</option>
                <option value="answered">Respondidas</option>
              </select>
            </div>
            <div className="col-md-2">
              <button type="button" className="btn btn-primary w-100" onClick={loadQuestions}>
                Filtrar
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm">
        <div className="card-body">
          {loading ? (
            <div className="text-center py-4">Cargando preguntas...</div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {questions.length === 0 && (
                <div className="text-center text-muted py-4">No hay preguntas para este filtro.</div>
              )}
              {questions.map((question) => (
                <div key={question.id} className="border rounded p-3 bg-light">
                  <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                    <div>
                      <div className="fw-bold">{question.productName}</div>
                      <small className="text-muted">{question.userName}</small>
                    </div>
                    <span className={`badge ${question.answer ? 'bg-success' : 'bg-warning text-dark'}`}>
                      {question.answer ? 'Respondida' : 'Pendiente'}
                    </span>
                  </div>
                  <p className="mb-3">{question.question}</p>
                  {question.answer && (
                    <div className="alert alert-success py-2">
                      <strong>Respuesta actual:</strong> {question.answer}
                    </div>
                  )}
                  <div className="row g-2">
                    <div className="col-md-10">
                      <textarea
                        className="form-control"
                        rows="3"
                        value={draftAnswers[question.id] ?? question.answer ?? ''}
                        onChange={(event) => handleAnswerChange(question.id, event.target.value)}
                        placeholder="Escribe la respuesta oficial para el cliente"
                      />
                    </div>
                    <div className="col-md-2 d-grid">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleSubmitAnswer(question.id)}
                        disabled={submittingId === question.id}
                      >
                        {submittingId === question.id ? 'Guardando...' : 'Guardar'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductQuestionAdmin;
