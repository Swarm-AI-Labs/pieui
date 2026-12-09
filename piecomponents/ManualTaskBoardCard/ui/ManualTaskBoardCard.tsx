import React from 'react'
import { PieCard, useAjaxSubmit, type SetUiAjaxConfigurationType } from '@swarm.ing/pieui'
import { ManualTaskBoardCardProps } from '../types'

const ManualTaskBoardCard = ({ data, setUiAjaxConfiguration }: ManualTaskBoardCardProps & { setUiAjaxConfiguration?: SetUiAjaxConfigurationType }) => {
    const {
    name,
    useSocketioSupport,
    useCentrifugeSupport,
    useMittSupport,
    centrifugeChannel,
    pathname,
    depsNames,
    kwargs,
} = data
    
    const ajaxSubmit = useAjaxSubmit(
        setUiAjaxConfiguration,
        kwargs,
        depsNames,
        pathname
    )

    return (
        <PieCard
            card='ManualTaskBoardCard'
            data={data}
            useSocketioSupport={useSocketioSupport}
            useCentrifugeSupport={useCentrifugeSupport}
            useMittSupport={useMittSupport}
            centrifugeChannel={centrifugeChannel}
            methods={{
            }}
        >
            <div>
                <h2>ManualTaskBoardCard</h2>
                {/* Add your component logic here */}
            </div>
        </PieCard>
    )
}

export default ManualTaskBoardCard
