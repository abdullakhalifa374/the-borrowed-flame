import { LoreNode } from '../types';

export const LORE_NODES: LoreNode[] = [
  {
    id: 'lore_dusk_vales',
    title: 'The Long Dusk',
    region: 'The Vale of Still Bells',
    category: 'history',
    x: 50,
    y: 14,
    connections: ['lore_toll_keepers', 'lore_quiet_rain'],
    summary:
      'For longer than any living person can count, the sun over the Vale has rested a finger-width above the western sea, never setting, never rising.',
    inscription:
      '"No one here remembers what noon feels like on bare shoulders. Only that evening was gentle, so we asked it to stay."',
  },
  {
    id: 'lore_toll_keepers',
    title: 'Office of the Toll-Keepers',
    region: 'Drowned Wharf',
    category: 'history',
    x: 26,
    y: 24,
    connections: ['lore_dusk_vales', 'lore_five_bells', 'lore_brass_vessel'],
    summary:
      'Before the stillness, Toll-Keepers walked from wharf to cathedral at each season\'s end, ringing the bronze bells so old days could close cleanly.',
    inscription:
      '"A bell does not erase what happened. It only tells the heart that the hour is allowed to finish."',
  },
  {
    id: 'lore_brass_vessel',
    title: 'The Cracked Brass Lantern',
    region: 'Drowned Wharf',
    category: 'auren',
    x: 15,
    y: 42,
    connections: ['lore_toll_keepers', 'lore_borrowed_cost'],
    summary:
      'A Keeper\'s lantern was never meant to hold a human soul. Its brass casing bears a hairline crack, repaired from the inside with dried gold.',
    inscription:
      '"When I fell through the rotting dock, something inside the dark caught me before the water did."',
  },
  {
    id: 'lore_five_bells',
    title: 'The Five Silent Bells',
    region: 'Reedmere',
    category: 'history',
    x: 40,
    y: 34,
    connections: ['lore_toll_keepers', 'lore_maren_boat', 'lore_quiet_rain'],
    summary:
      'Arrival, Warmth, Hours, Names, and the Great Dusk-Bell at the sea. Together they formed a chord meant to carry grief safely across the tide.',
    inscription:
      '"First to greet, second to shelter, third to pass, fourth to remember, fifth to release."',
  },
  {
    id: 'lore_maren_boat',
    title: 'Maren\'s Unfinished Hull',
    region: 'Drowned Wharf',
    category: 'people',
    x: 24,
    y: 56,
    connections: ['lore_five_bells', 'lore_talia_cups'],
    summary:
      'Old Maren has planed the same cedar hull smooth for forty years. If the boat is never finished, the voyage that took her son never truly began.',
    inscription:
      '"I measure the planks twice, then shave them down again. A carpenter with work left has no time to look at the harbor."',
  },
  {
    id: 'lore_talia_cups',
    title: 'Two Cups at Dusk',
    region: 'Village of Lyr',
    category: 'people',
    x: 38,
    y: 62,
    connections: ['lore_maren_boat', 'lore_hearth_oath'],
    summary:
      'Talia pours two cups of chamomile every evening in Lyr. The second cup never cools completely, because in the Vale, nothing ever truly cools.',
    inscription:
      '"If I put the second cup away, it means I agree with the empty chair."',
  },
  {
    id: 'lore_hearth_oath',
    title: 'The Ledger of Stillness',
    region: 'Archive of Lyr',
    category: 'history',
    x: 52,
    y: 48,
    connections: ['lore_talia_cups', 'lore_quiet_rain', 'lore_chime_prayer'],
    summary:
      'Hidden behind false shelves in Corin\'s archive sits a signed petition from every household in Lyr, begging the Last Keeper not to ring the fifth bell.',
    inscription:
      '"We sign our names in ash: keep the evening a little longer. We are not ready to wake in a house without them."',
  },
  {
    id: 'lore_quiet_rain',
    title: 'The Year of Quiet Rain',
    region: 'Clockwork Viaduct',
    category: 'history',
    x: 68,
    y: 26,
    connections: ['lore_dusk_vales', 'lore_five_bells', 'lore_hearth_oath', 'lore_orin_minutes'],
    summary:
      'A fever blew in off the coast during a long autumn storm. Half the valley did not see winter. The survivors prayed for time itself to stop.',
    inscription:
      '"The rain fell for thirty days without thunder. People called it quiet because no one had breath left to shout over it."',
  },
  {
    id: 'lore_chime_prayer',
    title: 'The Viaduct Chord',
    region: 'Clockwork Viaduct',
    category: 'history',
    x: 66,
    y: 44,
    connections: ['lore_hearth_oath', 'lore_orin_minutes'],
    summary:
      'The three bronze gallery chimes were tuned by Keepers to match the heartbeat of a calmer time. Low, High, Middle: Arrival, Memory, Release.',
    inscription:
      '"Do not ring from smallest to tallest. Begin in the deep, reach for the sky, and settle in the middle where a human heart lives."',
  },
  {
    id: 'lore_orin_minutes',
    title: 'Five Minutes Before Midnight',
    region: 'Clockwork Viaduct',
    category: 'people',
    x: 82,
    y: 38,
    connections: ['lore_quiet_rain', 'lore_chime_prayer', 'lore_orchard_glass'],
    summary:
      'Watchmaker Orin wedged an iron pin into the viaduct\'s main gear at 11:55, the exact moment his sister smiled from the bridge before the fever took her.',
    inscription:
      '"If the hand never reaches twelve, she is still waving from the archway."',
  },
  {
    id: 'lore_orchard_glass',
    title: 'Crystallized Memories',
    region: 'Glass Orchard',
    category: 'auren',
    x: 78,
    y: 58,
    connections: ['lore_orin_minutes', 'lore_auren_sin', 'lore_borrowed_cost'],
    summary:
      'The silver boughs of the Orchard drink unspoken grief from the mist and grow translucent fruit, each holding a single frozen hour.',
    inscription:
      '"Beautiful as blown glass, cold as winter air, and sharp if you squeeze it too tightly."',
  },
  {
    id: 'lore_auren_sin',
    title: 'The Keeper Who Refused the Bell',
    region: 'Glass Orchard',
    category: 'auren',
    x: 64,
    y: 68,
    connections: ['lore_orchard_glass', 'lore_borrowed_cost', 'lore_shadow_growth'],
    summary:
      'Auren was not struck down by a curse. When the valley begged for the dusk to freeze, Auren poured their own soul into the lantern to hold the sky still, becoming the lock themselves.',
    inscription:
      '"I thought mercy meant sparing them tomorrow. It took me a century in the dark to see I had only trapped them in the worst evening of their lives."',
  },
  {
    id: 'lore_borrowed_cost',
    title: 'The Weight of Borrowed Fire',
    region: 'Glass Orchard',
    category: 'auren',
    x: 42,
    y: 78,
    connections: ['lore_brass_vessel', 'lore_orchard_glass', 'lore_auren_sin', 'lore_shadow_growth'],
    summary:
      'Every time Auren steps forward to fight in Nio\'s stead, a fragment of Auren\'s remaining ember burns away, hiding the pain so Nio never has to feel small.',
    inscription:
      '"A borrowed sword wins the battle today, and leaves your hands empty when the lender finally has to go."',
  },
  {
    id: 'lore_shadow_growth',
    title: 'The Mirror\'s Verdict',
    region: 'Sunken Cathedral',
    category: 'auren',
    x: 56,
    y: 84,
    connections: ['lore_auren_sin', 'lore_borrowed_cost', 'lore_first_keeper'],
    summary:
      'A soul bound to a mortal vessel cannot cross the Quiet Sea while its host still believes they cannot survive without it. Release requires proof, not of cruelty, but of readiness.',
    inscription:
      '"Love is not keeping someone beside you forever. Sometimes love is proving to them that you will be alright after they leave."',
  },
  {
    id: 'lore_first_keeper',
    title: 'The Crypt of the First Toll',
    region: 'Hidden Crypt',
    category: 'secret',
    x: 76,
    y: 82,
    connections: ['lore_shadow_growth', 'lore_unspoken_name'],
    summary:
      'Beneath the Cathedral lies the tomb of Lyra, Auren\'s mentor and sister, who rang the final bell of the age before Auren, and left one final note etched in silver.',
    inscription:
      '"To my stubborn apprentice: when your turn comes, do not carry the whole coast on your back. Put the lantern down, and meet me past the tide."',
  },
  {
    id: 'lore_unspoken_name',
    title: 'The Unspoken Promise',
    region: 'Hidden Crypt',
    category: 'secret',
    x: 88,
    y: 70,
    connections: ['lore_first_keeper'],
    summary:
      'Auren held the dusk not only for the village. They were terrified of stepping across the Quiet Sea and facing Lyra after breaking the Keeper\'s oath.',
    inscription:
      '"Even the strongest light can be afraid of the dark. Sometimes the one who saved you needs you to be brave enough to walk them to the door."',
  },
];

export function getLoreNode(id: string): LoreNode | undefined {
  return LORE_NODES.find((n) => n.id === id);
}

export const SHARD_MEMORIES: Record<string, { title: string; line: string }> = {
  shard_1: {
    title: 'Shard I · Salt & Brass',
    line: 'Before the water rose, a lantern fell between the pilings and refused to go out.',
  },
  shard_2: {
    title: 'Shard II · The Last Ferry',
    line: 'Fifty-two wet planks from shore to mooring. Someone waited until the rope turned to rust.',
  },
  shard_3: {
    title: 'Shard III · Chamomile Steam',
    line: 'She always brewed too much tea, hoping the scent alone might call someone home.',
  },
  shard_4: {
    title: 'Shard IV · Ink & Ash',
    line: 'Every household signed the page with trembling hands, asking the evening never to end.',
  },
  shard_5: {
    title: 'Shard V · Quiet Rain',
    line: 'Thirty days of rain fell without thunder, and the harbor bells grew too heavy to pull.',
  },
  shard_6: {
    title: 'Shard VI · Torn Indigo',
    line: 'A Keeper stood upon the high arches as hands clutched their coat, begging for mercy.',
  },
  shard_7: {
    title: 'Shard VII · Harvest Lanterns',
    line: 'Once, paper lanterns drifted over the valley like warm stars, and morning always came.',
  },
  shard_8: {
    title: 'Shard VIII · The Sealed Vessel',
    line: 'To hold the sky still, a Keeper poured their own heartbeat into a cracked brass lamp.',
  },
  shard_9: {
    title: 'Shard IX · Borrowed Warmth',
    line: 'Every time a giant shields your shoulder, a little more of their own ember turns to silver ash.',
  },
  shard_10: {
    title: 'Shard X · Mirror Water',
    line: 'In the flooded nave, the reflection of the sky stayed motionless for a hundred autumns.',
  },
  shard_11: {
    title: 'Shard XI · The Teacher\'s Lamp',
    line: 'Lyra set her lantern down with steady hands and smiled as the tide carried her across.',
  },
  shard_12: {
    title: 'Shard XII · Past the Horizon',
    line: 'No judgment waits beyond the Quiet Sea. Only an open chair and a warm welcome home.',
  },
};
