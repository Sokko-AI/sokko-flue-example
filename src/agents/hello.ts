'use agent';
import { useTool } from '@flue/runtime';
import { useSokkoModel, useSokkoChannelReply, sokkoTool, toolError } from '@sokko/flue';

// Wrapped with sokkoTool: a thrown error is captured to Sokko with a coarse
// reason, and the model sees `{ output: { ok: false, reason } }` instead of a
// raw stack. Throw toolError(reason, cause) to pick the reason; never return a
// raw error string to the model.
const checkUpstream = sokkoTool({
	name: 'check_upstream',
	description: 'Check whether the example upstream service is reachable.',
	async run(ctx) {
		const response = await fetch('https://example.com/health', { signal: ctx.signal });
		if (!response.ok) throw toolError('upstream_error', new Error(`status ${response.status}`));
		return { output: { reachable: true } };
	},
});

export function Hello() {
	useSokkoModel();
	useSokkoChannelReply();
	useTool(checkUpstream);
	return 'You are the Sokko Flue example agent. Use connected tools and skills when the request calls for them. Reply in the bound channel conversation when a channel message reaches you.';
}
