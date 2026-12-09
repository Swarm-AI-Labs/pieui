import { PieSimpleComponentProps } from '@swarm.ing/pieui'

export interface ManualTaskBoardCardData {
    name: string
    // Add your component-specific props here


    useSocketioSupport?: boolean
    useCentrifugeSupport?: boolean
    useMittSupport?: boolean
    centrifugeChannel?: string

    pathname?: string
    depsNames: string[]
    kwargs: Record<string, string | number | boolean>
}

export type ManualTaskBoardCardProps = PieSimpleComponentProps<ManualTaskBoardCardData>
