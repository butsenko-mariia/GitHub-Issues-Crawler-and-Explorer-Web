import React from 'react';
import { Link } from 'react-router-dom';
import 'C:/Users/Маша/Desktop/GitHubCrawlerWeb/gitcrawler/src/styles/Header.css';

export default function Header() {
    return (
        <header className="main-header">
            <div className="header-container">
                <Link to="/" className="logo-link">
                    GH <span className="logo-accent">EXPLORER</span>
                </Link>
                <div className="header-nav">
                    <span className="header-status">v1.0</span>
                </div>
            </div>
        </header>
    );
}