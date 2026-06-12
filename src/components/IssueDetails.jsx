import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import 'C:/Users/Маша/Desktop/GitHubCrawlerWeb/gitcrawler/src/styles/IssueDetails.css';

export default function IssueDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [issue, setIssue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [summarizing, setSummarizing] = useState(false);

    useEffect(() => {
        fetchIssueDetails();
    }, [id]);

    const fetchIssueDetails = async () => {
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8080/api/issues/${id}`);
            if (!response.ok) throw new Error('Не вдалося завантажити деталі проблеми');
            const data = await response.json();
            setIssue(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSummarize = async () => {
        try {
            setSummarizing(true);
            const response = await fetch(`http://localhost:8080/api/issues/${id}/summarize`, {
                method: 'POST'
            });
            
            if (!response.ok) throw new Error('Помилка при генерації підсумку');
            
            const data = await response.json();
            
            setIssue(prev => ({
                ...prev,
                ai_summary: data.ai_summary
            }));
        } catch (err) {
            alert(err.message); 
        } finally {
            setSummarizing(false);
        }
    };

    if (loading) return <div className="dashboard-wrapper"><div className="dashboard-container"><p style={{textAlign: 'center'}}>Завантаження даних...</p></div></div>;
    if (error) return <div className="dashboard-wrapper"><div className="dashboard-container"><div className="error-box">{error}</div></div></div>;
    if (!issue) return null;

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-container">
                
                <div className="header-actions" style={{ justifyContent: 'flex-start', paddingBottom: '10px' }}>
                    <button onClick={() => navigate(-1)} className="sharp-btn outline back-btn-relative">
                        ← Назад
                    </button>
                    <span className={`status-badge large ${issue.state.toLowerCase()}`} style={{ marginLeft: 'auto' }}>
                        {issue.state}
                    </span>
                </div>

                <div className="issue-header">
                    <h1 className="issue-title">
                        {issue.title} <span className="issue-number-large">#{issue.issue_number}</span>
                    </h1>
                    
                    <div className="issue-meta">
                        <div className="meta-item">
                            <strong>Автор:</strong>{' '}
                            <Link to={`/repositories/${issue.repo_id}/authors/${issue.author_id}`} className="repo-link">
                                {issue.author_login || 'Деталі автора'}
                            </Link>
                        </div>
                        <div className="meta-item">
                            <strong>Створено:</strong> {new Date(issue.created_at).toLocaleDateString()}
                        </div>
                        {issue.updated_at && (
                            <div className="meta-item">
                                <strong>Оновлено:</strong> {new Date(issue.updated_at).toLocaleDateString()}
                            </div>
                        )}
                        <div className="meta-item">
                            <a href={issue.html_url} target="_blank" rel="noopener noreferrer" className="sharp-btn outline small-btn">
                                Відкрити на GitHub ↗
                            </a>
                        </div>
                    </div>
                </div>

                <div className="ai-summary-box">
                    <div className="ai-summary-header">
                        <h3>AI Підсумок</h3>
                        <button 
                            onClick={handleSummarize} 
                            disabled={summarizing}
                            className="sharp-btn ai-btn"
                        >
                            {summarizing ? 'Генерація...' : (issue.ai_summary ? 'Оновити підсумок' : 'Згенерувати підсумок')}
                        </button>
                    </div>
                    {issue.ai_summary ? (
                        <div className="ai-summary-content">
                            {issue.ai_summary}
                        </div>
                    ) : (
                        <p className="ai-summary-placeholder">
                            Підсумок ще не згенеровано. Натисніть кнопку, щоб ШІ проаналізував цю проблему.
                        </p>
                    )}
                </div>

                <div className="issue-body-box">
                    <h3>Опис проблеми</h3>
                    <div className="issue-body-content">
                        {issue.body ? issue.body : <em style={{color: '#999'}}>Опис відсутній.</em>}
                    </div>
                </div>

            </div>
        </div>
    );
}