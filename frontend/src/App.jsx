import { useEffect, useState } from 'react'

const STORAGE_THEME_KEY = 'envault_theme'
const STORAGE_LANG_KEY = 'envault_lang'

const TRANSLATIONS = {
    en: {
        newProject: '+ New project',
        loadingProjects: 'Loading projects...',
        noProjects: 'No projects yet. Create one to start.',
        selectProject: 'Select a project from the sidebar.',
        exportEnv: 'Export .env',
        exporting: 'Exporting...',
        addVariable: '+ Add variable',
        deleteProject: 'Delete project',
        confirmDeleteProject: 'Delete this project and all its variables?',
        confirmDeleteVariable: 'Delete variable {key}?',
        keyCol: 'Key',
        valueCol: 'Value',
        updatedCol: 'Updated',
        actionsCol: 'Actions',
        show: 'Show',
        hide: 'Hide',
        edit: 'Edit',
        history: 'History',
        delete: 'Delete',
        loadingVariables: 'Loading variables...',
        noVariables: 'No variables yet. Click "+ Add variable" to start.',
        modalNewProject: 'New Project',
        projectNamePlaceholder: 'Project name',
        projectDescPlaceholder: 'Description (optional)',
        modalAddVariable: 'Add Variable',
        modalEditVariable: 'Edit Variable',
        varKeyPlaceholder: 'KEY_NAME',
        varValuePlaceholder: 'Value',
        cancel: 'Cancel',
        save: 'Save',
        saving: 'Saving...',
        close: 'Close',
        historyTitle: 'Revision History',
        loadingHistory: 'Loading history...',
        noHistory: 'No revision history found.',
        initialValue: '(initial)',
        emptyValue: '(empty)',
        previousLabel: 'Previous',
        newLabel: 'New',
        requiredField: 'Please fill in the required field.',
        requestFailed: 'Request failed',
        themeToDark: 'Dark',
        themeToLight: 'Light',
        langSwitchLabel: 'UK',
    },
    uk: {
        newProject: '+ Новий проєкт',
        loadingProjects: 'Завантаження проєктів...',
        noProjects: 'Проєктів ще немає. Створіть перший проєкт.',
        selectProject: 'Оберіть проєкт на бічній панелі.',
        exportEnv: 'Експорт .env',
        exporting: 'Експорт...',
        addVariable: '+ Додати змінну',
        deleteProject: 'Видалити проєкт',
        confirmDeleteProject: 'Видалити цей проєкт і всі його змінні?',
        confirmDeleteVariable: 'Видалити змінну {key}?',
        keyCol: 'Ключ',
        valueCol: 'Значення',
        updatedCol: 'Оновлено',
        actionsCol: 'Дії',
        show: 'Показати',
        hide: 'Сховати',
        edit: 'Змінити',
        history: 'Історія',
        delete: 'Видалити',
        loadingVariables: 'Завантаження змінних...',
        noVariables: 'Змінних ще немає. Натисніть "+ Додати змінну", щоб почати.',
        modalNewProject: 'Новий проєкт',
        projectNamePlaceholder: 'Назва проєкту',
        projectDescPlaceholder: 'Опис (необов’язково)',
        modalAddVariable: 'Додати змінну',
        modalEditVariable: 'Редагувати змінну',
        varKeyPlaceholder: 'KEY_NAME',
        varValuePlaceholder: 'Значення',
        cancel: 'Скасувати',
        save: 'Зберегти',
        saving: 'Збереження...',
        close: 'Закрити',
        historyTitle: 'Історія змін',
        loadingHistory: 'Завантаження історії...',
        noHistory: 'Історія змін відсутня.',
        initialValue: '(початкове)',
        emptyValue: '(порожньо)',
        previousLabel: 'Було',
        newLabel: 'Стало',
        requiredField: 'Заповніть обов’язкове поле.',
        requestFailed: 'Помилка запиту',
        themeToDark: 'Темна',
        themeToLight: 'Світла',
        langSwitchLabel: 'EN',
    },
}

function getInitialLang() {
    try {
        return localStorage.getItem(STORAGE_LANG_KEY) === 'uk' ? 'uk' : 'en'
    } catch {
        return 'en'
    }
}

function getInitialTheme() {
    try {
        return localStorage.getItem(STORAGE_THEME_KEY) === 'dark' ? 'dark' : 'light'
    } catch {
        return 'light'
    }
}

const api = async (url, opts = {}) => {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts,
    })
    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || err.detail || res.statusText || `HTTP ${res.status}`)
    }
    return res.json()
}

export default function App() {
    const [lang, setLang] = useState(getInitialLang)
    const [theme, setTheme] = useState(getInitialTheme)
    const [projects, setProjects] = useState([])
    const [activeProject, setActiveProject] = useState(null)
    const [variables, setVariables] = useState([])
    const [showModal, setShowModal] = useState(null) // 'project' | 'variable' | 'edit' | 'history' | null
    const [editingVar, setEditingVar] = useState(null)
    const [historyVar, setHistoryVar] = useState(null)
    const [historyItems, setHistoryItems] = useState([])
    const [visibleValues, setVisibleValues] = useState(new Set())

    const [loadingProjects, setLoadingProjects] = useState(true)
    const [loadingVariables, setLoadingVariables] = useState(false)
    const [loadingHistory, setLoadingHistory] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [exporting, setExporting] = useState(false)
    const [error, setError] = useState('')

    const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key
    const locale = lang === 'uk' ? 'uk-UA' : 'en-US'

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        try {
            localStorage.setItem(STORAGE_THEME_KEY, theme)
        } catch {
            // ignore storage error
        }
    }, [theme])

    useEffect(() => {
        document.documentElement.lang = lang
        try {
            localStorage.setItem(STORAGE_LANG_KEY, lang)
        } catch {
            // ignore storage error
        }
    }, [lang])

    useEffect(() => {
        loadProjects()
    }, [])

    useEffect(() => {
        if (activeProject) {
            loadVariables(activeProject.id)
        }
    }, [activeProject?.id])

    function formatError(err) {
        return `${t('requestFailed')}: ${err.message}`
    }

    async function loadProjects() {
        setLoadingProjects(true)
        try {
            const data = await api('/api/projects')
            setProjects(data)
            setError('')
        } catch (err) {
            setError(formatError(err))
        } finally {
            setLoadingProjects(false)
        }
    }

    async function loadVariables(pid) {
        setLoadingVariables(true)
        try {
            const data = await api(`/api/projects/${pid}/variables`)
            setVariables(data)
            setVisibleValues(new Set())
            setError('')
        } catch (err) {
            setVariables([])
            setError(formatError(err))
        } finally {
            setLoadingVariables(false)
        }
    }

    async function createProject(name, description) {
        setSubmitting(true)
        try {
            const created = await api('/api/projects', {
                method: 'POST',
                body: JSON.stringify({ name: name.trim(), description: (description || '').trim() }),
            })
            setShowModal(null)
            await loadProjects()
            setActiveProject({ id: created.id, name: created.name, description: (description || '').trim(), var_count: 0 })
            setError('')
        } catch (err) {
            setError(formatError(err))
        } finally {
            setSubmitting(false)
        }
    }

    async function deleteProject(pid) {
        if (!confirm(t('confirmDeleteProject'))) return
        setSubmitting(true)
        try {
            await api(`/api/projects/${pid}`, { method: 'DELETE' })
            setActiveProject(null)
            setVariables([])
            await loadProjects()
            setError('')
        } catch (err) {
            setError(formatError(err))
        } finally {
            setSubmitting(false)
        }
    }

    async function addVariable(key, value) {
        if (!activeProject) return
        setSubmitting(true)
        try {
            await api(`/api/projects/${activeProject.id}/variables`, {
                method: 'POST',
                body: JSON.stringify({ key: key.trim(), value: value ?? '' }),
            })
            setShowModal(null)
            await loadVariables(activeProject.id)
            await loadProjects()
            setError('')
        } catch (err) {
            setError(formatError(err))
        } finally {
            setSubmitting(false)
        }
    }

    async function updateVariable(vid, key, value) {
        if (!activeProject) return
        setSubmitting(true)
        try {
            await api(`/api/variables/${vid}`, {
                method: 'PUT',
                body: JSON.stringify({ key: key.trim(), value: value ?? '' }),
            })
            setShowModal(null)
            setEditingVar(null)
            await loadVariables(activeProject.id)
            setError('')
        } catch (err) {
            setError(formatError(err))
        } finally {
            setSubmitting(false)
        }
    }

    async function deleteVariable(variable) {
        if (!activeProject) return
        if (!confirm(t('confirmDeleteVariable').replace('{key}', variable.key))) return
        setSubmitting(true)
        try {
            await api(`/api/variables/${variable.id}`, { method: 'DELETE' })
            await loadVariables(activeProject.id)
            await loadProjects()
            setError('')
        } catch (err) {
            setError(formatError(err))
        } finally {
            setSubmitting(false)
        }
    }

    async function openHistory(variable) {
        setHistoryVar(variable)
        setHistoryItems([])
        setShowModal('history')
        setLoadingHistory(true)
        try {
            const entries = await api(`/api/variables/${variable.id}/history`)
            setHistoryItems(entries)
            setError('')
        } catch (err) {
            setError(formatError(err))
        } finally {
            setLoadingHistory(false)
        }
    }

    function toggleVisibility(vid) {
        const next = new Set(visibleValues)
        if (next.has(vid)) next.delete(vid)
        else next.add(vid)
        setVisibleValues(next)
    }

    async function exportEnv() {
        if (!activeProject) return
        setExporting(true)
        setError('')
        try {
            const res = await fetch(`/api/projects/${activeProject.id}/export`)
            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                throw new Error(err.error || err.detail || res.statusText || `HTTP ${res.status}`)
            }
            const text = await res.text()
            const blob = new Blob([text], { type: 'text/plain' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `${activeProject.name}.env`
            a.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
        } catch (err) {
            setError(formatError(err))
        } finally {
            setExporting(false)
        }
    }

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h1>envault</h1>
                    <div className="controls-row">
                        <button
                            type="button"
                            className="btn-control"
                            onClick={() => setLang(lang === 'en' ? 'uk' : 'en')}
                        >
                            {t('langSwitchLabel')}
                        </button>
                        <button
                            type="button"
                            className="btn-control"
                            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                        >
                            {theme === 'light' ? t('themeToDark') : t('themeToLight')}
                        </button>
                    </div>
                </div>

                <button
                    type="button"
                    className="btn btn-primary"
                    style={{ marginBottom: 12, width: '100%' }}
                    onClick={() => {
                        setError('')
                        setShowModal('project')
                    }}
                >
                    {t('newProject')}
                </button>

                <div className="project-list">
                    {loadingProjects ? (
                        <div className="sidebar-state">{t('loadingProjects')}</div>
                    ) : projects.length === 0 ? (
                        <div className="sidebar-state">{t('noProjects')}</div>
                    ) : (
                        projects.map((p) => (
                            <div
                                key={p.id}
                                className={`project-item ${activeProject?.id === p.id ? 'active' : ''}`}
                                onClick={() => setActiveProject(p)}
                            >
                                <span className="project-name">{p.name}</span>
                                <span className="count">{p.var_count}</span>
                            </div>
                        ))
                    )}
                </div>
            </aside>

            <main className="main-content">
                {error && (
                    <div className="error-banner" role="alert">
                        <span>{error}</span>
                        <button
                            type="button"
                            className="error-dismiss"
                            aria-label="Dismiss error"
                            onClick={() => setError('')}
                        >
                            &times;
                        </button>
                    </div>
                )}

                {activeProject ? (
                    <>
                        <div className="header-row">
                            <div>
                                <h2>{activeProject.name}</h2>
                                {activeProject.description && (
                                    <p className="project-desc">{activeProject.description}</p>
                                )}
                            </div>
                            <div className="header-actions">
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    disabled={exporting}
                                    onClick={exportEnv}
                                >
                                    {exporting ? t('exporting') : t('exportEnv')}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => {
                                        setError('')
                                        setShowModal('variable')
                                    }}
                                >
                                    {t('addVariable')}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    disabled={submitting}
                                    onClick={() => deleteProject(activeProject.id)}
                                >
                                    {t('deleteProject')}
                                </button>
                            </div>
                        </div>

                        {loadingVariables ? (
                            <div className="empty-state">{t('loadingVariables')}</div>
                        ) : variables.length > 0 ? (
                            <table className="var-table">
                                <thead>
                                    <tr>
                                        <th>{t('keyCol')}</th>
                                        <th>{t('valueCol')}</th>
                                        <th>{t('updatedCol')}</th>
                                        <th>{t('actionsCol')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {variables.map((v) => (
                                        <tr key={v.id}>
                                            <td className="key">{v.key}</td>
                                            <td className={`value ${visibleValues.has(v.id) ? 'visible' : ''}`}>
                                                {visibleValues.has(v.id) ? (v.value || t('emptyValue')) : '••••••••'}
                                            </td>
                                            <td className="updated-cell">
                                                {new Date(v.updated_at).toLocaleDateString(locale)}
                                            </td>
                                            <td className="actions">
                                                <button type="button" onClick={() => toggleVisibility(v.id)}>
                                                    {visibleValues.has(v.id) ? t('hide') : t('show')}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setError('')
                                                        setEditingVar(v)
                                                        setShowModal('edit')
                                                    }}
                                                >
                                                    {t('edit')}
                                                </button>
                                                <button type="button" onClick={() => openHistory(v)}>
                                                    {t('history')}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="action-danger"
                                                    disabled={submitting}
                                                    onClick={() => deleteVariable(v)}
                                                >
                                                    {t('delete')}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="empty-state">{t('noVariables')}</div>
                        )}
                    </>
                ) : (
                    <div className="empty-state">{t('selectProject')}</div>
                )}
            </main>

            {showModal === 'project' && (
                <ModalForm
                    title={t('modalNewProject')}
                    fields={[
                        { name: 'name', placeholder: t('projectNamePlaceholder'), required: true },
                        { name: 'description', placeholder: t('projectDescPlaceholder'), required: false },
                    ]}
                    t={t}
                    submitting={submitting}
                    onSubmit={(data) => createProject(data.name, data.description)}
                    onClose={() => setShowModal(null)}
                />
            )}

            {showModal === 'variable' && (
                <ModalForm
                    title={t('modalAddVariable')}
                    fields={[
                        { name: 'key', placeholder: t('varKeyPlaceholder'), required: true },
                        { name: 'value', placeholder: t('varValuePlaceholder'), required: false },
                    ]}
                    t={t}
                    submitting={submitting}
                    onSubmit={(data) => addVariable(data.key, data.value)}
                    onClose={() => setShowModal(null)}
                />
            )}

            {showModal === 'edit' && editingVar && (
                <ModalForm
                    title={t('modalEditVariable')}
                    initialValues={{ key: editingVar.key, value: editingVar.value }}
                    fields={[
                        { name: 'key', placeholder: t('varKeyPlaceholder'), required: true },
                        { name: 'value', placeholder: t('varValuePlaceholder'), required: false },
                    ]}
                    t={t}
                    submitting={submitting}
                    onSubmit={(data) => updateVariable(editingVar.id, data.key, data.value)}
                    onClose={() => {
                        setShowModal(null)
                        setEditingVar(null)
                    }}
                />
            )}

            {showModal === 'history' && historyVar && (
                <div
                    className="modal-overlay"
                    onClick={() => {
                        setShowModal(null)
                        setHistoryVar(null)
                    }}
                >
                    <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
                        <h3>
                            {t('historyTitle')}: <span className="mono-key">{historyVar.key}</span>
                        </h3>

                        {loadingHistory ? (
                            <div className="modal-state">{t('loadingHistory')}</div>
                        ) : historyItems.length === 0 ? (
                            <div className="modal-state">{t('noHistory')}</div>
                        ) : (
                            <div className="history-list">
                                {historyItems.map((entry) => (
                                    <div key={entry.id} className="history-item">
                                        <div className="history-time">
                                            {new Date(entry.changed_at).toLocaleString(locale)}
                                        </div>
                                        <div className="history-diff">
                                            <div>
                                                <span className="history-label">{t('previousLabel')}: </span>
                                                <code>
                                                    {entry.old_value === null
                                                        ? t('initialValue')
                                                        : entry.old_value || t('emptyValue')}
                                                </code>
                                            </div>
                                            <div>
                                                <span className="history-label">{t('newLabel')}: </span>
                                                <code>{entry.new_value || t('emptyValue')}</code>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={() => {
                                    setShowModal(null)
                                    setHistoryVar(null)
                                }}
                            >
                                {t('close')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function ModalForm({ title, fields, initialValues = {}, onSubmit, onClose, t, submitting }) {
    const [values, setValues] = useState(initialValues)
    const [validationError, setValidationError] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        for (const f of fields) {
            if (f.required && !(values[f.name] || '').trim()) {
                setValidationError(t('requiredField'))
                return
            }
        }
        setValidationError('')
        onSubmit(values)
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
                <h3>{title}</h3>
                {validationError && <div className="modal-error">{validationError}</div>}
                {fields.map((f) => (
                    <input
                        key={f.name}
                        placeholder={f.placeholder}
                        value={values[f.name] ?? ''}
                        onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
                    />
                ))}
                <div className="modal-actions">
                    <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
                        {t('cancel')}
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? t('saving') : t('save')}
                    </button>
                </div>
            </form>
        </div>
    )
}
