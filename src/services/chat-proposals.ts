import { chatProposalSchema, PROPOSAL_TYPE_LABELS, type ChatProposal } from "@/domain/chat-proposal";

const FENCE = "```devjr-acao";

function completeBlocks(): RegExp {
  return /^```devjr-acao\n(.*)\n```$/gm;
}

function parseProposal(json: string): ChatProposal | null {
  try {
    const parsed = chatProposalSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function encodeProposal(proposal: ChatProposal): string {
  return "\n\n" + FENCE + "\n" + JSON.stringify(proposal) + "\n```";
}

export interface SplitReply {
  text: string;
  proposals: ChatProposal[];
}

function withoutUnfinishedBlock(text: string): string {
  const start = text.lastIndexOf(FENCE);
  return start === -1 ? text : text.slice(0, start);
}

export function splitReply(content: string): SplitReply {
  const proposals: ChatProposal[] = [];
  const text = content.replace(completeBlocks(), (block, json: string) => {
    const proposal = parseProposal(json);
    if (!proposal) return block;
    proposals.push(proposal);
    return "";
  });
  return { text: withoutUnfinishedBlock(text).trim(), proposals };
}

export function replaceProposal(content: string, proposal: ChatProposal): string {
  return content.replace(completeBlocks(), (block, json: string) =>
    parseProposal(json)?.id === proposal.id ? encodeProposal(proposal).trimStart() : block,
  );
}

function describeProposal(proposal: ChatProposal): string {
  const title = proposal.tipo === "flashcard" ? proposal.dados.pergunta : proposal.dados.titulo;
  return "[Proposta mostrada ao usuário: " + PROPOSAL_TYPE_LABELS[proposal.tipo] + ' "' + title + '". Situação: ' + proposal.status + "]";
}

export function describeProposalsForModel(content: string): string {
  return content.replace(completeBlocks(), (block, json: string) => {
    const proposal = parseProposal(json);
    return proposal ? describeProposal(proposal) : block;
  });
}
