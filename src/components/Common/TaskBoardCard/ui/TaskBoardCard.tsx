import { DragEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import PieCard from '../../../PieCard'
import {
    TaskBoardCardProps,
    TaskBoardFilter,
    TaskBoardItem,
} from '../types'

const FALLBACK_EMPTY_TEXT = 'No tasks yet'
const FALLBACK_PLACEHOLDER = 'Add a task'
const DND_MIME = 'text/pieui-task-id'

const makeId = (): string => {
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const sanitizeFilter = (value: string | undefined): TaskBoardFilter => {
    if (value === 'active' || value === 'done') return value
    return 'all'
}

const normalizePersistedItem = (item: unknown): TaskBoardItem | null => {
    if (!item || typeof item !== 'object') return null
    const record = item as Record<string, unknown>
    if (typeof record.text !== 'string') return null

    return {
        id: typeof record.id === 'string' && record.id ? record.id : makeId(),
        text: record.text.trim(),
        done: Boolean(record.done),
        createdAt:
            typeof record.createdAt === 'number' && Number.isFinite(record.createdAt)
                ? record.createdAt
                : Date.now(),
    }
}

const buildInitialItems = (initialItems?: string[]): TaskBoardItem[] => {
    if (!initialItems || initialItems.length === 0) return []

    return initialItems
        .map((text) => text.trim())
        .filter((text) => text.length > 0)
        .map((text, index) => ({
            id: `seed-${index}-${makeId()}`,
            text,
            done: false,
            createdAt: Date.now() + index,
        }))
}

const moveItemById = (
    source: TaskBoardItem[],
    draggedId: string,
    targetId: string
): TaskBoardItem[] => {
    if (!draggedId || !targetId || draggedId === targetId) return source

    const fromIndex = source.findIndex((item) => item.id === draggedId)
    const toIndex = source.findIndex((item) => item.id === targetId)
    if (fromIndex === -1 || toIndex === -1) return source

    const copy = [...source]
    const [moved] = copy.splice(fromIndex, 1)
    copy.splice(toIndex, 0, moved)
    return copy
}

const TaskBoardCard = ({ data }: TaskBoardCardProps) => {
    const storageKey = useMemo(
        () => data.storageKey || `pieui:task-board:${data.name || 'default'}`,
        [data.name, data.storageKey]
    )
    const [draft, setDraft] = useState('')
    const [search, setSearch] = useState('')
    const [items, setItems] = useState<TaskBoardItem[]>([])
    const [filter, setFilter] = useState<TaskBoardFilter>(
        sanitizeFilter(data.defaultFilter)
    )
    const [ready, setReady] = useState(false)
    const [draggedId, setDraggedId] = useState<string | null>(null)
    const [dragOverId, setDragOverId] = useState<string | null>(null)

    useEffect(() => {
        if (typeof window === 'undefined') return

        try {
            const raw = window.localStorage.getItem(storageKey)
            if (!raw) {
                setItems(buildInitialItems(data.initialItems))
                setReady(true)
                return
            }

            const parsed = JSON.parse(raw)
            if (!Array.isArray(parsed)) {
                setItems(buildInitialItems(data.initialItems))
                setReady(true)
                return
            }

            const hydrated = parsed
                .map(normalizePersistedItem)
                .filter((entry): entry is TaskBoardItem => {
                    return Boolean(entry && entry.text.length > 0)
                })
            setItems(hydrated)
        } catch {
            setItems(buildInitialItems(data.initialItems))
        } finally {
            setReady(true)
        }
    }, [data.initialItems, storageKey])

    useEffect(() => {
        if (!ready || typeof window === 'undefined') return
        window.localStorage.setItem(storageKey, JSON.stringify(items))
    }, [items, ready, storageKey])

    const filteredItems = useMemo(() => {
        const query = search.trim().toLowerCase()

        return items.filter((item) => {
            const byFilter =
                filter === 'all' ||
                (filter === 'active' && !item.done) ||
                (filter === 'done' && item.done)
            const bySearch =
                query.length === 0 || item.text.toLowerCase().includes(query)
            return byFilter && bySearch
        })
    }, [filter, items, search])

    const total = items.length
    const done = items.filter((item) => item.done).length
    const active = total - done

    const addTask = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const text = draft.trim()
        if (!text) return

        const nextItem: TaskBoardItem = {
            id: makeId(),
            text,
            done: false,
            createdAt: Date.now(),
        }
        setItems((prev) => [nextItem, ...prev])
        setDraft('')
    }

    const toggleTask = (id: string) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, done: !item.done } : item
            )
        )
    }

    const removeTask = (id: string) => {
        setItems((prev) => prev.filter((item) => item.id !== id))
    }

    const clearDone = () => {
        setItems((prev) => prev.filter((item) => !item.done))
    }

    const onDragStart = (event: DragEvent<HTMLButtonElement>, id: string) => {
        setDraggedId(id)
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData(DND_MIME, id)
    }

    const onDragOver = (event: DragEvent<HTMLLIElement>, id: string) => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
        if (dragOverId !== id) {
            setDragOverId(id)
        }
    }

    const onDrop = (event: DragEvent<HTMLLIElement>, targetId: string) => {
        event.preventDefault()
        const sourceId =
            draggedId || event.dataTransfer.getData(DND_MIME) || null
        if (!sourceId || sourceId === targetId) {
            setDragOverId(null)
            setDraggedId(null)
            return
        }

        setItems((prev) => moveItemById(prev, sourceId, targetId))
        setDragOverId(null)
        setDraggedId(null)
    }

    const onDragEnd = () => {
        setDragOverId(null)
        setDraggedId(null)
    }

    return (
        <PieCard card="TaskBoardCard" data={data}>
            <section
                style={{
                    border: '1px solid #d1d5db',
                    borderRadius: 12,
                    padding: 16,
                    background: '#ffffff',
                    color: '#111827',
                    fontFamily:
                        'ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif',
                    ...data.sx,
                }}
            >
                <header style={{ marginBottom: 12 }}>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                        {data.title || 'Task Board'}
                    </h3>
                    {data.subtitle ? (
                        <p
                            style={{
                                margin: '6px 0 0',
                                color: '#6b7280',
                                fontSize: 14,
                            }}
                        >
                            {data.subtitle}
                        </p>
                    ) : null}
                </header>

                <form
                    onSubmit={addTask}
                    style={{ display: 'flex', gap: 8, marginBottom: 10 }}
                >
                    <input
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder={data.placeholder || FALLBACK_PLACEHOLDER}
                        style={{
                            flex: 1,
                            border: '1px solid #d1d5db',
                            borderRadius: 8,
                            padding: '8px 10px',
                        }}
                    />
                    <button
                        type="submit"
                        style={{
                            border: 0,
                            borderRadius: 8,
                            padding: '8px 12px',
                            background: '#111827',
                            color: '#ffffff',
                            cursor: 'pointer',
                        }}
                    >
                        Add
                    </button>
                </form>

                {data.showSearch !== false ? (
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search tasks"
                        style={{
                            width: '100%',
                            border: '1px solid #d1d5db',
                            borderRadius: 8,
                            padding: '8px 10px',
                            marginBottom: 10,
                        }}
                    />
                ) : null}

                <div
                    style={{
                        display: 'flex',
                        gap: 8,
                        alignItems: 'center',
                        marginBottom: 10,
                    }}
                >
                    {(['all', 'active', 'done'] as TaskBoardFilter[]).map(
                        (nextFilter) => (
                            <button
                                key={nextFilter}
                                type="button"
                                onClick={() => setFilter(nextFilter)}
                                style={{
                                    border: '1px solid #d1d5db',
                                    borderRadius: 8,
                                    padding: '6px 10px',
                                    cursor: 'pointer',
                                    background:
                                        filter === nextFilter
                                            ? '#111827'
                                            : '#ffffff',
                                    color:
                                        filter === nextFilter
                                            ? '#ffffff'
                                            : '#111827',
                                }}
                            >
                                {nextFilter}
                            </button>
                        )
                    )}
                    <button
                        type="button"
                        onClick={clearDone}
                        style={{
                            marginLeft: 'auto',
                            border: '1px solid #d1d5db',
                            borderRadius: 8,
                            padding: '6px 10px',
                            background: '#ffffff',
                            cursor: 'pointer',
                        }}
                    >
                        Clear done
                    </button>
                </div>

                {data.showStats !== false ? (
                    <p style={{ margin: '0 0 10px', fontSize: 13, color: '#6b7280' }}>
                        Total: {total} | Active: {active} | Done: {done}
                    </p>
                ) : null}
                <p style={{ margin: '0 0 10px', fontSize: 12, color: '#6b7280' }}>
                    Drag tasks by ⋮⋮ to reorder
                </p>

                {!ready ? (
                    <p style={{ margin: 0, color: '#6b7280' }}>Loading tasks...</p>
                ) : filteredItems.length === 0 ? (
                    <p style={{ margin: 0, color: '#6b7280' }}>
                        {data.emptyStateText || FALLBACK_EMPTY_TEXT}
                    </p>
                ) : (
                    <ul
                        style={{
                            listStyle: 'none',
                            margin: 0,
                            padding: 0,
                            display: 'grid',
                            gap: 8,
                        }}
                    >
                        {filteredItems.map((item) => (
                            <li
                                key={item.id}
                                onDragOver={(event) => onDragOver(event, item.id)}
                                onDrop={(event) => onDrop(event, item.id)}
                                style={{
                                    border:
                                        dragOverId === item.id
                                            ? '1px solid #111827'
                                            : '1px solid #e5e7eb',
                                    borderRadius: 8,
                                    padding: '8px 10px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    background:
                                        draggedId === item.id
                                            ? '#f9fafb'
                                            : '#ffffff',
                                }}
                            >
                                <button
                                    type="button"
                                    draggable
                                    onDragStart={(event) =>
                                        onDragStart(event, item.id)
                                    }
                                    onDragEnd={onDragEnd}
                                    aria-label="Reorder task"
                                    style={{
                                        border: 0,
                                        background: 'transparent',
                                        color: '#6b7280',
                                        cursor: 'grab',
                                        padding: 0,
                                        lineHeight: 1,
                                    }}
                                >
                                    ⋮⋮
                                </button>
                                <input
                                    type="checkbox"
                                    checked={item.done}
                                    onChange={() => toggleTask(item.id)}
                                />
                                <span
                                    style={{
                                        flex: 1,
                                        textDecoration: item.done
                                            ? 'line-through'
                                            : 'none',
                                        opacity: item.done ? 0.65 : 1,
                                    }}
                                >
                                    {item.text}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => removeTask(item.id)}
                                    style={{
                                        border: 0,
                                        background: 'transparent',
                                        color: '#ef4444',
                                        cursor: 'pointer',
                                    }}
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </PieCard>
    )
}

export default TaskBoardCard
