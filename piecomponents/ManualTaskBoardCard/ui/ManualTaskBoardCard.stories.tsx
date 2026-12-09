import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PieDecorator } from "@/.storybook/decorators";
import ManualTaskBoardCard from "./ManualTaskBoardCard";
import type { ManualTaskBoardCardData } from "../types";

const defaultData: ManualTaskBoardCardData = {
  name: "Review onboarding checklist",
  pathname: "/api/manual-task-board/submit",
  depsNames: ["assignee", "priority", "dueDate"],
  kwargs: {
    assignee: "Operations team",
    priority: "high",
    dueDate: "2026-05-15",
    requiresApproval: true,
  },
};

const meta = {
  title: "PieComponents/ManualTaskBoardCard",
  component: ManualTaskBoardCard,
  decorators: [PieDecorator],
  argTypes: {
    data: { control: "object" },
    setUiAjaxConfiguration: { control: false },
  },
  args: {
    data: defaultData,
    setUiAjaxConfiguration: () => {},
  },
} satisfies Meta<typeof ManualTaskBoardCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithRealtimeSupport: Story = {
  args: {
    data: {
      ...defaultData,
      name: "Live production support tasks",
      useSocketioSupport: true,
      useCentrifugeSupport: true,
      useMittSupport: true,
      centrifugeChannel: "manual-task-board:production-support",
    },
  },
};

export const MinimalConfiguration: Story = {
  args: {
    data: {
      name: "Manual follow-up",
      depsNames: [],
      kwargs: {},
    },
  },
};
