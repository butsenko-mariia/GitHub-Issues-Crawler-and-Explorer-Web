import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import 'C:/Users/Маша/Desktop/GitHubCrawlerWeb/gitcrawler/src/styles/AuthorDetails.css';

export default function AuthorDetails() {
    const { repoId, authorId } = useParams();
    const navigate = useNavigate();

    const [authorStats, setAuthorStats] = useState(null);
    const [authorIssues, setAuthorIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAuthorData = async () => {
            try {
                setLoading(true);
                
                const statsResponse = await fetch(`http://localhost:8080/api/authors/${authorId}/repositories/${repoId}/stats`);
                if (!statsResponse.ok) throw new Error('Не вдалося завантажити статистику автора');
                const statsData = await statsResponse.json();
                setAuthorStats(statsData);

                const issuesResponse = await fetch(`http://localhost:8080/api/repositories/${repoId}/issues`);
                if (issuesResponse.ok) {
                    const issuesData = await issuesResponse.json();
                    const filtered = issuesData.filter(issue => issue.author_id === authorId);
                    setAuthorIssues(filtered);
                }

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAuthorData();
    }, [repoId, authorId]);

    if (loading) return <div className="dashboard-wrapper"><div className="dashboard-container"><p style={{textAlign: 'center'}}>Завантаження профілю розробника...</p></div></div>;
    if (error) return <div className="dashboard-wrapper"><div className="dashboard-container"><div className="error-box">{error}</div></div></div>;
    if (!authorStats) return null;

    const openCount = authorIssues.filter(i => i.state === 'OPEN').length;
    const closedCount = authorIssues.filter(i => i.state === 'CLOSED').length;

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-container">
                
                <div className="header-actions" style={{ justifyContent: 'center' }}>
                    <button onClick={() => navigate(-1)} className="sharp-btn outline back-btn">
                        ← Назад
                    </button>
                    <h1 className="dashboard-title" style={{ marginBottom: 0 }}>Профіль розробника</h1>
                </div>

                <div className="author-card">
                    <div className="author-info-block">
                        <h2>{authorStats.name || authorStats.login}</h2>
                        <p className="author-username">@{authorStats.login}</p>
                        
                        <div className="author-meta-links">
                            <a href={authorStats.profile_url} target="_blank" rel="noopener noreferrer" className="sharp-btn outline small-btn">
                                Профіль на GitHub ↗
                            </a>
                        </div>
                    </div>

                    <div className="author-stats-sidebar">
                        <div className="stat-row">
                            <span className="stat-label">Всього створено тікетів:</span>
                            <span className="stat-value">{authorStats.issues_count}</span>
                        </div>
                        <div className="stat-sub-info">
                            <span style={{ color: '#2da44e' }}>● {openCount} Open</span>
                            <span style={{ color: '#8250df', marginLeft: '15px' }}>● {closedCount} Closed</span>
                        </div>
                    </div>
                </div>

                <div className="author-issues-section">
                    <h3>Створені Issues у цьому репозиторії</h3>
                    
                    {authorIssues.length === 0 ? (
                        <p style={{ color: '#666', fontStyle: 'italic' }}>Цей користувач не створював чистих issues (можливо, були тільки Pull Requests).</p>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '80px' }}>Номер</th>
                                    <th>Назва проблеми</th>
                                    <th style={{ width: '100px' }}>Статус</th>
                                </tr>
                            </thead>
                            <tbody>
                                {authorIssues.map(issue => (
                                    <tr key={issue.id}>
                                        <td style={{ fontFamily: 'monospace', color: '#666' }}>#{issue.issue_number}</td>
                                        <td>
                                            <Link to={`/issues/${issue.id}`} className="repo-link" style={{ fontWeight: 'normal', borderBottom: 'none' }}>
                                                {issue.title}
                                            </Link>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${issue.state.toLowerCase()}`}>
                                                {issue.state}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

            </div>
        </div>
    );
}