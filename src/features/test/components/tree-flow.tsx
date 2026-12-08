"use client";

import { useCallback, useState, useEffect, useMemo } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  ReactFlowProvider,
  addEdge,
  type Node,
  type Edge,
  type Connection,
  BackgroundVariant,
  useReactFlow,
  type Viewport,
} from "reactflow";
import "reactflow/dist/style.css";
import { TreeNode } from "./tree-node";
import { TreeLayoutManager } from "../lib/tree-layout-manager";
import type { TreeFlowProps } from "../api/tree-flow-props";
import { useGetTreeNodes } from "../api/use-get-tree-nodes";
import { useCreateTreeNode } from "../api/use-create-tree-node";
import { useUpdateTreeNode } from "../api/use-update-tree-node";
import { useDeleteTreeNode } from "../api/use-delete-tree-node";
import { useToggleStar } from "../api/use-toggle-stars";

import { useGetWorkspaceMembers } from "../api/use-get-workspace-members";
import { useExpandNodeWithAI } from "../api/use-ai-tree-generation";
import { useMobile } from "@/hooks/use-mobile";
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Sparkles,
  GitBranch,
  Network,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AITreeDialog } from "./ai-tree-dialog";
import { aiTreeService } from "@/lib/ai-service";
import { useConfirm } from "@/hooks/use-confirm";

const nodeTypes = {
  treeNode: TreeNode,
};

const edgeOptions = {
  animated: true,
  style: {
    strokeWidth: 2,
    stroke: "#3b82f6",
    strokeDasharray: "8,4",
  },
  type: "default",
  pathOptions: {
    borderRadius: 20,
  },
};

const getMiniMapNodeColor = (node: Node) => {
  if (node.data.isStarred) {
    return "#ef4444";
  }
  if (node.data.level == 0) {
    return "#FFF000";
  }
  return "#3b82f6";
};

export function TreeFlow({
  workspaceId,
  sidebarOpen,
  activeNodeId,
}: TreeFlowProps & { sidebarOpen?: boolean; activeNodeId?: string }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [activePopup, setActivePopup] = useState<string | null>(null);
  const [isAIDialogOpen, setIsAIDialogOpen] = useState(false);
  const [initialViewport, setInitialViewport] = useState<Viewport | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const isMobile = useMobile();
  const [mobileViewMode, setMobileViewMode] = useState<"branches" | "canvas">(
    "branches",
  );
  const [collapsedBranchIds, setCollapsedBranchIds] = useState<Set<string>>(
    new Set(),
  );

  useEffect(() => {
    setIsMounted(true);
    const saved = localStorage.getItem(`test-tree-viewport-${workspaceId}`);
    if (saved) {
      try {
        setInitialViewport(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load viewport", e);
      }
    }
  }, [workspaceId]);

  const onMoveEnd = useCallback(
    (event: any, viewport: Viewport) => {
      localStorage.setItem(
        `test-tree-viewport-${workspaceId}`,
        JSON.stringify(viewport),
      );
    },
    [workspaceId],
  );

  const { data: treeNodes, isLoading: nodesLoading } = useGetTreeNodes({
    workspaceId,
  });
  const { data: members, isLoading: membersLoading } = useGetWorkspaceMembers({
    workspaceId,
  });
  const createNode = useCreateTreeNode();
  const updateNode = useUpdateTreeNode();
  const deleteNode = useDeleteTreeNode();
  const expandWithAI = useExpandNodeWithAI();
  const toggleStar = useToggleStar();

  const [ConfirmDialog, confirm] = useConfirm(
    "Are you sure?",
    "This action cannot be undone.",
  );

  const layoutManager = useMemo(() => new TreeLayoutManager(), []);

  // Function to check if a node should be visible (not hidden by collapsed parent)
  const isNodeVisible = useCallback((nodeId: string, allNodes: any[]) => {
    const node = allNodes.find((n) => n.nodeId === nodeId);
    if (!node || !node.parentId) return true;

    // Check if any ancestor is collapsed
    let currentParentId = node.parentId;
    while (currentParentId) {
      const parentNode = allNodes.find((n) => n.nodeId === currentParentId);
      if (parentNode?.isCollapsed) {
        return false;
      }
      currentParentId = parentNode?.parentId;
    }
    return true;
  }, []);

  // Function to get all descendant nodes of a given node
  const getDescendantNodes = useCallback(
    (nodeId: string, allNodes: any[]): string[] => {
      const descendants: string[] = [];
      const children = allNodes.filter((n) => n.parentId === nodeId);

      for (const child of children) {
        descendants.push(child.nodeId);
        descendants.push(...getDescendantNodes(child.nodeId, allNodes));
      }

      return descendants;
    },
    [],
  );

  const updateNodeHandler = useCallback(
    async (
      nodeId: string,
      updates: Partial<{
        title: string;
        description: string;
        status: string;
        isCollapsed: boolean;
      }>,
    ) => {
      const updateData: any = { nodeId, workspaceId };
      if (updates.title) updateData.title = updates.title;
      if (updates.description) updateData.description = updates.description;
      if (updates.status) updateData.status = updates.status;
      if (updates.isCollapsed !== undefined)
        updateData.isCollapsed = updates.isCollapsed;

      try {
        await updateNode(updateData);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to update node",
        );
      }
    },
    [workspaceId, updateNode],
  );

  // Toggle collapse state of a node
  const toggleNodeCollapse = useCallback(
    (nodeId: string) => {
      const node = treeNodes?.find((n) => n.nodeId === nodeId);
      if (!node) return;

      const newCollapsedState = !node.isCollapsed;

      updateNodeHandler(nodeId, {
        // @ts-ignore - we added isCollapsed to the mutation
        isCollapsed: newCollapsedState,
      });
    },
    [treeNodes, updateNodeHandler],
  );

  const createInitialWorkspaceNode = useCallback(async () => {
    // Close any pending AI dialog open state before creating a manual node
    setIsAIDialogOpen(false);
    try {
      await createNode({
        workspaceId,
        title: "Workspace",
        description: "Main workspace node",
        position: { x: 400, y: 100 },
      });
      toast.success("Workspace node created!");
    } catch (error) {
      toast.error("Failed to create workspace node");
    }
  }, [workspaceId, createNode]);

  const expandNodeWithAIHandler = useCallback(
    async (nodeId: string, customPrompt?: string) => {
      try {
        const node = treeNodes?.find((n) => n.nodeId === nodeId);
        if (!node) {
          toast.error("Node not found");
          return;
        }

        toast.info("Generating child nodes with AI...");

        const rootNode = treeNodes?.find((n) => n.level === 0);
        const projectContext = rootNode
          ? `${rootNode.title}: ${rootNode.description}`
          : "General project";

        const childNodes = customPrompt
          ? await aiTreeService.expandNodeWithPrompt(
              node.title,
              node.description || "",
              customPrompt,
              projectContext,
            )
          : await aiTreeService.expandNode(
              node.title,
              node.description || "",
              projectContext,
            );

        await expandWithAI({
          workspaceId,
          parentNodeId: nodeId,
          childNodes,
        });

        toast.success("Node expanded with AI successfully!");
      } catch (error) {
        console.error("AI Node Expansion Error:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to expand node with AI",
        );
      }
    },
    [workspaceId, expandWithAI, treeNodes],
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const addChildNodeHandler = useCallback(
    async (parentId: string) => {
      try {
        const parentNode = nodes.find((n) => n.id === parentId);
        const childrenCount = edges.filter((e) => e.source === parentId).length;
        const newPosition = {
          x: (parentNode?.position.x || 0) + 350,
          y: (parentNode?.position.y || 0) + childrenCount * 150 - 75,
        };

        await createNode({
          workspaceId,
          parentId,
          title: "New Node",
          description: "New child node",
          position: newPosition,
        });
        toast.success("Child node created successfully!");

        // Auto-expand the parent if it was collapsed
        const parentData = treeNodes?.find((n) => n.nodeId === parentId);
        if (parentData?.isCollapsed) {
          toggleNodeCollapse(parentId);
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to create child node",
        );
      }
    },
    [workspaceId, createNode, nodes, edges, treeNodes, toggleNodeCollapse],
  );

  const deleteNodeHandler = useCallback(
    async (nodeId: string) => {
      const ok = await confirm();

      if (ok) {
        try {
          await deleteNode({ nodeId });
          toast.success("Node deleted successfully!");
        } catch (error) {
          toast.error(
            error instanceof Error ? error.message : "Failed to delete node",
          );
        }
      }
    },
    [deleteNode, confirm],
  );

  const togglestar = useCallback(
    async (nodeId: string) => {
      toggleStar({ nodeId });
    },
    [toggleStar],
  );

  useEffect(() => {
    if (!treeNodes || treeNodes.length === 0) return;

    const reactFlowNodes: Node[] = [];
    const reactFlowEdges: Edge[] = [];

    const nodeMap = new Map();
    treeNodes.forEach((node) => {
      nodeMap.set(node.nodeId, node);
    });

    const processNode = (node: any) => {
      // Only process visible nodes
      if (!isNodeVisible(node.nodeId, treeNodes)) {
        return;
      }

      const directChildren = treeNodes.filter(
        (n) => n.parentId === node.nodeId,
      );
      const hasChildren = directChildren.length > 0;
      const isCollapsed = node.isCollapsed || false;

      const reactFlowNode: Node = {
        id: node.nodeId,
        type: "treeNode",
        position: { x: 0, y: 0 },
        data: {
          label: node.title,
          description: node.description || "No description",
          status: node.status,
          isStarred: node.isStarred || false,
          uniqueId: node.nodeId,
          level: node.level || 0,
          users:
            node.users?.map((user: any) => ({
              id: user.memberId,
              name: user.user?.name || "Unknown",
              initials: user.user?.name?.charAt(0).toUpperCase() || "U",
              image: user.user?.image,
            })) || [],
          onAddChild: () => addChildNodeHandler(node.nodeId),
          onDelete: () => deleteNodeHandler(node.nodeId),
          onExpandWithAI: (prompt: string) =>
            expandNodeWithAIHandler(node.nodeId, prompt),
          isRoot: node.level === 0,
          hasChildren: hasChildren,
          isCollapsed: isCollapsed,
          onToggleCollapse: () => toggleNodeCollapse(node.nodeId),
          childNodes: directChildren.map((child) => ({
            id: child.nodeId,
            label: child.title,
            status: child.status,
          })),
          workspaceId,
          isActive: !!activeNodeId && node.nodeId === activeNodeId,
          onUpdateNode: updateNodeHandler,
        },
      };
      reactFlowNodes.push(reactFlowNode);

      // Only add edges to visible child nodes
      if (node.parentId && isNodeVisible(node.parentId, treeNodes)) {
        reactFlowEdges.push({
          id: `e${node.parentId}-${node.nodeId}`,
          source: node.parentId,
          target: node.nodeId,
          ...edgeOptions,
        });
      }
    };

    treeNodes.forEach(processNode);

    const positionedNodes = layoutManager.recalculateTreeLayout(
      reactFlowNodes,
      reactFlowEdges,
    );

    // Wrap the layout calculation in setTimeout
    const timer = setTimeout(() => {
      const positionedNodes = layoutManager.recalculateTreeLayout(
        reactFlowNodes,
        reactFlowEdges,
      );

      setNodes(positionedNodes);
      setEdges(reactFlowEdges);
    }, 0);

    return () => clearTimeout(timer);
  }, [
    treeNodes,
    workspaceId,
    setNodes,
    setEdges,
    expandNodeWithAIHandler,
    isNodeVisible,
    toggleNodeCollapse,
    activeNodeId,
    layoutManager,
    addChildNodeHandler,
    deleteNodeHandler,
    updateNodeHandler,
  ]);

  const closePopup = useCallback(() => {
    setActivePopup(null);
  }, []);

  const togglePopup = useCallback((nodeId: string) => {
    setActivePopup((prev) => (prev === nodeId ? null : nodeId));
  }, []);

  if (!isMounted) return null;

  if (nodesLoading || membersLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <p className="text-sm text-muted-foreground">Loading tree data...</p>
        </div>
      </div>
    );
  }

  if (!treeNodes || treeNodes.length === 0) {
    return (
      <>
        <div className="w-full h-full flex items-center justify-center">
          <div className="flex flex-col items-center gap-4 p-8 border-2 border-dashed border-border rounded-lg">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Start Your Workspace Tree
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first workspace node manually or let AI generate a
                complete project breakdown
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={createInitialWorkspaceNode}
                variant="outline"
                className="flex items-center gap-2 bg-transparent"
                size="lg"
              >
                <Plus className="w-4 h-4" />
                Create Manually
              </Button>
              <Button
                onClick={() => setIsAIDialogOpen(true)}
                className="flex items-center gap-2"
                size="lg"
              >
                <Sparkles className="w-4 h-4" />
                Generate with AI
              </Button>
            </div>
          </div>
        </div>

        {/* Mount the dialog even in empty state so it can open immediately */}
        <AITreeDialog
          isOpen={isAIDialogOpen}
          onClose={() => setIsAIDialogOpen(false)}
          workspaceId={workspaceId}
        />
      </>
    );
  }

  const nodesWithCallbacks = nodes.map((node) => {
    return {
      ...node,
      data: {
        ...node.data,
        isPopupOpen: false,
        onTogglePopup: () => {},
        onClosePopup: closePopup,
        members: members || [],
        workspaceId: workspaceId || "your-workspace-id",
      },
    };
  });

  const styledEdges = edges.map((edge) => ({
    ...edge,
    ...edgeOptions,
  }));

  const toggleBranchCollapse = (nodeId: string) => {
    setCollapsedBranchIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const renderMobileBranchNode = (
    nodeId: string,
    depth = 0,
  ): React.ReactNode => {
    const node = treeNodes?.find((n: any) => n.nodeId === nodeId);
    if (!node) return null;
    const children = (treeNodes || []).filter(
      (n: any) => n.parentId === nodeId,
    );
    const isCollapsed = collapsedBranchIds.has(nodeId);

    return (
      <div key={nodeId} className="select-none">
        <div
          className="flex items-center gap-2 py-2.5 px-3 rounded-xl border border-border/60 bg-card mb-1.5 shadow-2xs"
          style={{ marginLeft: `${Math.min(depth * 16, 64)}px` }}
        >
          {children.length > 0 ? (
            <button
              onClick={() => toggleBranchCollapse(nodeId)}
              className="p-1 rounded-md hover:bg-muted text-muted-foreground shrink-0"
              aria-label={isCollapsed ? "Expand branch" : "Collapse branch"}
            >
              {isCollapsed ? (
                <ChevronRight className="size-4" />
              ) : (
                <ChevronDown className="size-4" />
              )}
            </button>
          ) : (
            <span className="w-6 shrink-0 flex justify-center">
              <span className="size-1.5 rounded-full bg-primary/50" />
            </span>
          )}

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {node.title || "Untitled"}
            </p>
            {node.status && (
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {node.status}
              </span>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => addChildNodeHandler(node.nodeId)}
            title="Add child node"
          >
            <Plus className="size-4" />
          </Button>
        </div>

        {!isCollapsed &&
          children.map((child: any) =>
            renderMobileBranchNode(child.nodeId, depth + 1),
          )}
      </div>
    );
  };

  if (isMobile && mobileViewMode === "branches") {
    const rootNodes = (treeNodes || []).filter((n: any) => !n.parentId);
    return (
      <div className="flex flex-col h-full w-full">
        <ConfirmDialog />
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b">
          <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
            <button
              onClick={() => setMobileViewMode("branches")}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-background shadow-xs"
            >
              <GitBranch className="size-3.5" />
              Branches
            </button>
            <button
              onClick={() => setMobileViewMode("canvas")}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-muted-foreground"
            >
              <Network className="size-3.5" />
              Canvas
            </button>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1"
            onClick={() => setIsAIDialogOpen(true)}
          >
            <Sparkles className="size-3.5 text-violet-500" />
            AI Tree
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto pb-16">
          {rootNodes.map((root: any) => renderMobileBranchNode(root.nodeId, 0))}
        </div>

        <AITreeDialog
          isOpen={isAIDialogOpen}
          onClose={() => setIsAIDialogOpen(false)}
          workspaceId={workspaceId}
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full relative" onClick={closePopup}>
      {isMobile && (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setMobileViewMode("branches")}
          className="absolute top-2 right-2 z-20 h-8 text-xs gap-1.5 shadow-md"
        >
          <GitBranch className="size-3.5" />
          Branches View
        </Button>
      )}
      <ConfirmDialog />
      <ReactFlow
        key={`flow-${workspaceId}-${nodes.length}`}
        nodes={nodesWithCallbacks}
        edges={styledEdges}
        fitView={!initialViewport}
        defaultViewport={initialViewport || undefined}
        onMoveEnd={onMoveEnd}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        className="bg-background/50 dark:bg-muted/30"
        panOnDrag={true}
        zoomOnScroll={true}
        zoomOnPinch={true}
      >
        <Controls />
        {!isMobile && (
          <MiniMap
            nodeColor={getMiniMapNodeColor}
            maskColor="rgba(0, 0, 0, 0.2)"
            pannable={true}
            zoomable={true}
            className="bg-background border border-border rounded-lg transition-all duration-300"
            style={{
              width: sidebarOpen ? 150 : 200,
              height: sidebarOpen ? 120 : 150,
            }}
          />
        )}

        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          className="opacity-30"
        />
      </ReactFlow>
    </div>
  );
}
