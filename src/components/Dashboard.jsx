import React, { useState, useEffect } from 'react';
import 'C:/Users/Маша/Desktop/GitHubCrawlerWeb/gitcrawler/src/styles/Dashboard.css'; 
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const [repositories, setRepositories] = useState([]);
    const [repoUrl, setRepoUrl] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    
    const [progressMap, setProgressMap] = useState({});
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const API_BASE_URL = 'http://localhost:8080/api/repositories';

    useEffect(() => {
        fetchRepositories();
    }, []);

    const fetchRepositories = async () => {
        try {
            setLoading(true);
            const response = await fetch(API_BASE_URL);
            if (!response.ok) throw new Error('Не вдалося завантажити репозиторії');
            const data = await response.json();
            setRepositories(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddRepository = async (e) => {
        e.preventDefault();
        setError(null);

        if (!repoUrl.includes('github.com')) {
            setError('Будь ласка, введіть коректний URL GitHub репозиторію');
            return;
        }

        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: repoUrl })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Помилка при додаванні репозиторію');
            }

            setRepositories(prev => [...prev, data]);
            setRepoUrl('');
            startProgressPolling(data.id);

        } catch (err) {
            setError(err.message);
        }
    };

    const handleReCrawl = async (id) => {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}/crawl`, { method: 'POST' });
            if (!response.ok) throw new Error('Помилка при запуску пересканування');
            startProgressPolling(id);
        } catch (err) {
            setError(err.message);
        }
    };

    const startProgressPolling = (repoId) => {
        const pollInterval = setInterval(async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/${repoId}/progress`);
                if (!response.ok) return;
                
                const progressData = await response.json();
                
                setProgressMap(prev => ({
                    ...prev,
                    [repoId]: progressData
                }));

                if (progressData.status === 'DONE' || progressData.status === 'ERROR') {
                    clearInterval(pollInterval);
                    if (progressData.status === 'DONE') {
                        fetchRepositories(); 
                    }
                    
                    setTimeout(() => {
                        setProgressMap(prev => {
                            const newMap = { ...prev };
                            delete newMap[repoId];
                            return newMap;
                        });
                    }, 5000);
                }
            } catch (err) {
                console.error("Помилка отримання прогресу", err);
                clearInterval(pollInterval);
            }
        }, 1500); 
    };

    const filteredRepositories = repositories.filter(repo => 
        repo.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-container">
                <h1 className="dashboard-title">GitHub Issues Explorer</h1>

                {error && <div className="error-box">{error}</div>}

                <form onSubmit={handleAddRepository} className="control-panel">
                    <input 
                        type="text" 
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        placeholder="https://github.com/owner/repo"
                        className="sharp-input"
                        required
                    />
                    <button type="submit" className="sharp-btn">
                        Crawl Issues
                    </button>
                </form>

                {Object.keys(progressMap).length > 0 && (
                    <div className="progress-box">
                        <h3>Активні процеси сканування</h3>
                        {Object.entries(progressMap).map(([id, progress]) => {
                            const repo = repositories.find(r => r.id === id);
                            const repoName = repo ? repo.name : 'Завантаження...';
                            
                            return (
                                <div key={id} className="progress-item">
                                    <strong>{repoName}:</strong> [{progress.status}] 
                                    {progress.status === 'RUNNING' && ` Збережено: ${progress.crawled_count} | Сторінка API: ${progress.current_page}`}
                                    {progress.status === 'DONE' && ` Успішно завершено! Оброблено тікетів: ${progress.crawled_count}.`}
                                    {progress.status === 'ERROR' && <span style={{ color: '#d32f2f' }}> Помилка: {progress.message}</span>}
                                </div>
                            );
                        })}
                    </div>
                )}

                <div className="control-panel" style={{ justifyContent: 'flex-start' }}>
                    <input 
                        type="text" 
                        placeholder="Пошук за назвою репозиторію..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="sharp-input search-input"
                    />
                </div>

                {loading ? <p style={{ textAlign: 'center' }}>Завантаження даних...</p> : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>URL репозиторію</th>
                                <th>Назва</th>
                                <th>Завантажено Issues</th>
                                <th>Всього (на GitHub)</th>
                                <th>Унікальні автори</th>
                                <th>Дії</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRepositories.map(repo => (
                                <tr key={repo.id}>
                                    <td>
                                        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="repo-link">
                                            {repo.url.replace('https://github.com/', '')}
                                        </a>
                                    </td>
                                    <td><strong>{repo.name}</strong></td>
                                    <td>{repo.crawled_issues_count}</td>
                                    <td>{repo.total_issues}</td>
                                    <td>
                                        <Link to={`/repositories/${repo.id}/authors`} className="repo-link">
                                            {repo.unique_authors_count}
                                        </Link>
                                    </td>
                                    <td className="action-buttons">
                                        <button 
                                            onClick={() => window.location.href = `/repositories/${repo.id}/issues`} 
                                            className="sharp-btn outline"
                                        >
                                            Відкрити Issues
                                        </button>
                                        <button 
                                            onClick={() => handleReCrawl(repo.id)}
                                            disabled={progressMap[repo.id]?.status === 'RUNNING'}
                                            className="sharp-btn"
                                        >
                                            Оновити (Re-crawl)
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredRepositories.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px', color: '#777' }}>
                                        Репозиторії не знайдено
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