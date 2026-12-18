import { nativeListObject as n, anyNativeListSequence as any } from '../list/native-definition-projection.js';
import { isBuilderWhitespace, trimBuilderWhitespace } from '../../../contracts/text.js';
function trimEnd(value) {
    let end = value.length;
    while (end > 0 && isBuilderWhitespace(value[end - 1]))
        end--;
    return value.slice(0, end);
}
/** Entire original renderer; NewLine is the actual StringBuilder.AppendLine platform newline. */
export class NativeDesignPlanRenderer {
    Validator;
    NewLine;
    constructor(Validator, NewLine) {
        this.Validator = Validator;
        this.NewLine = NewLine;
    }
    Render(tree) {
        this.Validator.Validate(tree, true);
        const singleKnowledge = n(n(tree).Nodes).length === 2
            && any(tree.Nodes, node => n(node).ParentNodeId === null && node.Kind === 'app-plan')
            && any(tree.Nodes, node => n(node).ParentNodeId !== null && node.Kind === 'app-knowledge-plan');
        if (singleKnowledge || n(tree.Nodes).length === 1 && n(n(tree.Nodes)[0]).Kind === 'app-knowledge-plan') {
            const knowledge = n(this.Validator.Bindings.Query.Single(tree.Nodes, node => n(node).Kind === 'app-knowledge-plan'));
            return trimBuilderWhitespace(this.WithoutSuppliedTitles(knowledge.Markdown, n(tree.Nodes).map(node => n(node).Title)));
        }
        let markdown = '';
        for (const value of this.Validator.OrderedNodes(tree)) {
            const node = n(value), newline = this.NewLine;
            markdown += '## ' + (node.Title ?? '') + newline + newline + (node.Summary ?? '') + newline + newline + (node.Markdown ?? '') + newline + newline;
        }
        return trimEnd(markdown);
    }
    WithoutSuppliedTitles(body, titles) {
        return n(body).split('\n').filter(line => {
            const trimmed = trimBuilderWhitespace(line);
            let level = 0;
            while (trimmed[level] === '#')
                level++;
            if (level < 1 || level > 6 || trimmed.length <= level || trimmed[level] !== ' ')
                return true;
            let heading = trimBuilderWhitespace(trimmed.slice(level));
            while (heading.endsWith('#'))
                heading = heading.slice(0, -1);
            return !titles.includes(trimEnd(heading));
        }).join('\n');
    }
}
