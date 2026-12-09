import { registerPieComponent } from '../../../util/registry'
import TaskBoardCard from './ui/TaskBoardCard'

export default registerPieComponent({
    name: 'TaskBoardCard',
    component: TaskBoardCard,
    metadata: {
        author: 'Swarm.ing',
        description:
            'Self-contained local task board with filters and localStorage persistence',
        tags: ['local-storage', 'tasks', 'interactive'],
    },
})
