import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import 'C:/Users/Маша/Desktop/GitHubCrawlerWeb/gitcrawler/src/styles/IssuesList.css';

export default function IssuesList() {
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [searchTitle, setSearchTitle] = useState('');
    const [searchAuthor, setSearchAuthor] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    useEffect(() => {
        fetchIssues();
    }, [id]);

    const fetchIssues = async () => {
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8080/api/repositories/${id}/issues`);
            if (!response.ok) throw new Error('Не вдалося завантажити список проблем');
            const data = await response.json();
            setIssues(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const filteredIssues = issues.filter(issue => {
        const matchesTitle = issue.title.toLowerCase().includes(searchTitle.toLowerCase());
        const matchesAuthor = (issue.author_login || '').toLowerCase().includes(searchAuthor.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || issue.state === statusFilter;
        
        return matchesTitle && matchesAuthor && matchesStatus;
    });

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-container">
                
                <div className="header-actions">
                    <button onClick={() => navigate('/')} className="sharp-btn outline back-btn">
                        ← Назад до Dashboard
                    </button>
                    <h1 className="dashboard-title" style={{ marginBottom: 0}}>Список Issues</h1>
                    <button 
                        onClick={() => navigate(`/repositories/${id}/authors`)} 
                        className="sharp-btn" 
                        style={{ position: 'absolute', right: 0 }}
                        >
                        Співавтори
                    </button>
                </div>

                {error && <div className="error-box">{error}</div>}

                <div className="filters-panel">
                    <input 
                        type="text" 
                        placeholder="Пошук за назвою..." 
                        value={searchTitle}
                        onChange={(e) => setSearchTitle(e.target.value)}
                        className="sharp-input"
                        style={{ flex: 2 }}
                    />
                    <input 
                        type="text" 
                        placeholder="Фільтр за автором..." 
                        value={searchAuthor}
                        onChange={(e) => setSearchAuthor(e.target.value)}
                        className="sharp-input"
                        style={{ flex: 1 }}
                    />
                    <select 
                        value={statusFilter} 
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="sharp-select"
                    >
                        <option value="ALL">Всі статуси</option>
                        <option value="OPEN">Open</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>

                {loading ? <p style={{ textAlign: 'center' }}>Завантаження тікетів...</p> : (
                    <table className="data-table issues-table">
                        <thead>
                            <tr>
                                <th style={{ width: '80px' }}>Номер</th>
                                <th>Назва проблеми</th>
                                <th>Автор</th>
                                <th style={{ width: '100px' }}>Статус</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredIssues.map(issue => (
                                <tr key={issue.id}>
                                    <td className="issue-number">#{issue.issue_number}</td>
                                    <td>
                                        <Link to={`/issues/${issue.id}`} className="repo-link issue-title-link">
                                            {issue.title}
                                        </Link>
                                    </td>
                                    <td>
                                        <Link to={`/repositories/${id}/authors/${issue.author_id}`} className="repo-link author-link">
                                            {issue.author_login || 'Невідомо'}
                                        </Link>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${issue.state.toLowerCase()}`}>
                                            {issue.state}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredIssues.length === 0 && (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: '#777' }}>
                                        Тікетів за цими критеріями не знайдено
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}