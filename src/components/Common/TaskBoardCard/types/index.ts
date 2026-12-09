import { CSSProperties } from 'react'
import { PieSimpleComponentProps } from '../../../../types'

export type TaskBoardFilter = 'all' | 'active' | 'done'

export interface TaskBoardItem {
    id: string
    text: string
    done: boolean
    createdAt: number
}

export interface TaskBoardCardData {
    name: string
    title?: string
    subtitle?: string
    placeholder?: string
    emptyStateText?: string
    storageKey?: string
    initialItems?: string[]
    defaultFilter?: TaskBoardFilter
    showSearch?: boolean
    showStats?: boolean
    sx?: CSSProperties
}

export interface TaskBoardCardProps
    extends PieSimpleComponentProps<TaskBoardCardData> {}
