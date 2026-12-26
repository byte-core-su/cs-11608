import { CharacterId, ExpressionType, PlayerAvatarId } from '../types/game';

export interface PlayerAvatarOption {
  id: PlayerAvatarId;
  name: string;
  roleTag: string;
  src: string;
}

export const PLAYER_AVATAR_OPTIONS: PlayerAvatarOption[] = [
  {
    id: 'agent_01',
    name: '星野 藍',
    roleTag: '王牌偵探',
    src: './assets/avatars/agent_01.jpg',
  },
  {
    id: 'agent_02',
    name: '晴空 葵',
    roleTag: '推理隊長',
    src: './assets/avatars/agent_02.jpg',
  },
  {
    id: 'agent_03',
    name: '極光 凱',
    roleTag: '資安防衛',
    src: './assets/avatars/agent_03.jpg',
  },
  {
    id: 'agent_04',
    name: '晨曦 櫻',
    roleTag: '法規調解',
    src: './assets/avatars/agent_04.jpg',
  },
  {
    id: 'agent_05',
    name: '柴犬探長',
    roleTag: '特勤萌犬',
    src: './assets/avatars/agent_05.jpg',
  },
  {
    id: 'agent_06',
    name: '機甲貓頭鷹',
    roleTag: '智慧精靈',
    src: './assets/avatars/agent_06.jpg',
  },
];

export const COMMANDER_ACTION_PORTRAIT = './assets/avatars/commander_lin_action.jpg';

export function getPlayerAvatarOption(avatarId?: string): PlayerAvatarOption {
  return (
    PLAYER_AVATAR_OPTIONS.find((opt) => opt.id === avatarId) || PLAYER_AVATAR_OPTIONS[0]
  );
}

export function getCharacterPortraitSrc(
  characterId: CharacterId,
  expression?: ExpressionType
): string {
  if (characterId === 'hacker_zero' && expression === 'shocked') {
    return './assets/avatars/hacker_zero_shocked.jpg';
  }
  return `./assets/avatars/${characterId}.jpg`;
}

/** 透明去背半身立繪（供日系 AVG 對話舞台、法庭證人席與大廳聚光燈破框演出） */
export function getCharacterStandeeSrc(characterId: CharacterId): string {
  return `./assets/avatars/cutouts/${characterId}.png`;
}
