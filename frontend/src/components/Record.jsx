import React from 'react';
export default function Record({ record, onDelete }) {
  return <article className="record">
    <div className="record-top"><div><p className="eyebrow">EXTRACTED WEBSITE</p>
      <h2>{record.title}</h2><a href={record.url} target="_blank" rel="noreferrer">{record.url}</a></div>
      {onDelete && <button className="danger" onClick={() => onDelete(record._id)}>Delete record</button>}</div>
    <p className="muted">{record.description || 'No meta description available.'}</p>
    <div className="metrics compact"><div><strong>{record.headings.length}</strong><span>Headings</span></div><div><strong>{record.links.length}</strong><span>Links</span></div><div><strong>{record.imageCount}</strong><span>Images</span></div></div>
    <div className="record-grid"><section><h3>Headings</h3>{record.headings.length ? <ul>{record.headings.map((h, i) => <li key={i}>{h}</li>)}</ul> : <p className="muted">No headings.</p>}</section>
    <section><h3>Links</h3>{record.links.length ? <ul>{record.links.map(link => <li key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{link.text}</a><small>{link.url}</small></li>)}</ul> : <p className="muted">No links.</p>}</section></div>
    <h3>Text preview</h3><p className="preview">{record.text || 'No text found.'}</p>
    <small className="muted">Saved: {new Date(record.createdAt).toLocaleString()}</small>
  </article>;
}
