import { requireValue } from '../contracts/values.js';
import { nativeWorkflowDefaultNodeHeight, nativeWorkflowDefaultNodeWidth, nativeWorkflowGatewayHeight, nativeWorkflowGatewayWidth, nativeWorkflowSupportedStencilTypes } from '../core/index.js';
/** Flowcraft first aligns content top-left, then adds graphposition.x/y to the
 * translation. Negative node or route origins must never become negative insets.
 * Card/gateway sizes follow Builder WorkflowNodeGraphJson and Flowcraft v2;
 * legacy bounds describe another renderer and do not size these cards.
 */
export function approvalWorkflowInitialViewport(nodes) {
    const cards = nodes.filter(node => node.stencil.id !== 'SequenceFlow');
    requireValue(cards.length > 0, 'WorkflowLayoutEmpty', 'childshapes');
    const routePoints = nodes.filter(node => node.stencil.id === 'SequenceFlow').flatMap(node => node.vertices ?? []);
    for (const point of routePoints)
        requireValue(Number.isFinite(point.x) && Number.isFinite(point.y), 'InvalidWorkflowRoutePoint', 'vertices');
    const boxes = cards.map(node => {
        const position = node.position;
        requireValue(position !== undefined && Number.isFinite(position.x) && Number.isFinite(position.y), 'InvalidWorkflowPosition', node.stencil.id);
        const type = node.stencil.id;
        requireValue(nativeWorkflowSupportedStencilTypes.includes(type), 'WorkflowLayoutUnsupportedNode', type);
        const gateway = type === 'InclusiveGateway' || type === 'Connector';
        let width = gateway ? nativeWorkflowGatewayWidth : nativeWorkflowDefaultNodeWidth;
        let height = gateway ? nativeWorkflowGatewayHeight : nativeWorkflowDefaultNodeHeight;
        if (type === 'LoopBody') {
            const size = node.size;
            requireValue(typeof size?.width === 'number' && Number.isFinite(size.width) && size.width > 0
                && typeof size.height === 'number' && Number.isFinite(size.height) && size.height > 0, 'InvalidWorkflowNodeSize', type);
            ({ width, height } = size);
        }
        return { x: position.x, y: position.y, right: position.x + width, bottom: position.y + height };
    });
    const x = Math.min(...boxes.map(box => box.x), ...routePoints.map(point => point.x));
    const y = Math.min(...boxes.map(box => box.y), ...routePoints.map(point => point.y));
    return { x: Math.max(90, x + 90), y: Math.max(45, y + 45),
        width: Math.max(470, Math.max(...boxes.map(box => box.right), ...routePoints.map(point => point.x)) - x),
        height: Math.max(185, Math.max(...boxes.map(box => box.bottom), ...routePoints.map(point => point.y)) - y) };
}
