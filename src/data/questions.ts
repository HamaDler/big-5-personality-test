/**
 * IPIP-NEO-120 question bank (Johnson, 2014).
 *
 * All 120 items, their keys and their order are those of the published
 * inventory, checked against https://ipip.ori.org/30FacetNEO-PI-RItems.htm and
 * the author's questionnaire at https://osf.io/tbmh5/. The only change is the
 * leading "I", so that each item reads as a full sentence.
 *
 * The order interleaves the five traits, so neighbouring questions never
 * measure the same thing. 55 items are reverse-keyed. The norms in norms.json
 * only apply to exactly these items: do not edit, add or remove any without
 * rebuilding the norms.
 */

import { BigFiveTrait, Facet, Question } from '../types';

/** Bump when items change, so saved sessions and results are not mixed up. */
export const QUESTIONNAIRE_VERSION = 2;

const FORWARD = false;
const REVERSED = true;

function item(
  id: number,
  text: string,
  trait: BigFiveTrait,
  facet: Facet,
  reverseScored: boolean,
): Question {
  return { id, text, trait, facet, reverseScored };
}

export const questions: Question[] = [
  item(1, 'I worry about things.', 'neuroticism', 'anxiety', FORWARD),
  item(2, 'I make friends easily.', 'extraversion', 'friendliness', FORWARD),
  item(3, 'I have a vivid imagination.', 'openness', 'imagination', FORWARD),
  item(4, 'I trust others.', 'agreeableness', 'trust', FORWARD),
  item(5, 'I complete tasks successfully.', 'conscientiousness', 'self_efficacy', FORWARD),
  item(6, 'I get angry easily.', 'neuroticism', 'anger', FORWARD),
  item(7, 'I love large parties.', 'extraversion', 'gregariousness', FORWARD),
  item(8, 'I believe in the importance of art.', 'openness', 'artistic_interests', FORWARD),
  item(9, 'I use others for my own ends.', 'agreeableness', 'morality', REVERSED),
  item(10, 'I like to tidy up.', 'conscientiousness', 'orderliness', FORWARD),
  item(11, 'I often feel blue.', 'neuroticism', 'depression', FORWARD),
  item(12, 'I take charge.', 'extraversion', 'assertiveness', FORWARD),
  item(13, 'I experience my emotions intensely.', 'openness', 'emotionality', FORWARD),
  item(14, 'I love to help others.', 'agreeableness', 'altruism', FORWARD),
  item(15, 'I keep my promises.', 'conscientiousness', 'dutifulness', FORWARD),
  item(16, 'I find it difficult to approach others.', 'neuroticism', 'self_consciousness', FORWARD),
  item(17, 'I am always busy.', 'extraversion', 'activity_level', FORWARD),
  item(18, 'I prefer variety to routine.', 'openness', 'adventurousness', FORWARD),
  item(19, 'I love a good fight.', 'agreeableness', 'cooperation', REVERSED),
  item(20, 'I work hard.', 'conscientiousness', 'achievement_striving', FORWARD),
  item(21, 'I go on binges.', 'neuroticism', 'immoderation', FORWARD),
  item(22, 'I love excitement.', 'extraversion', 'excitement_seeking', FORWARD),
  item(23, 'I love to read challenging material.', 'openness', 'intellect', FORWARD),
  item(24, 'I believe that I am better than others.', 'agreeableness', 'modesty', REVERSED),
  item(25, 'I am always prepared.', 'conscientiousness', 'self_discipline', FORWARD),
  item(26, 'I panic easily.', 'neuroticism', 'vulnerability', FORWARD),
  item(27, 'I radiate joy.', 'extraversion', 'cheerfulness', FORWARD),
  item(28, 'I tend to vote for liberal political candidates.', 'openness', 'liberalism', FORWARD),
  item(29, 'I sympathize with the homeless.', 'agreeableness', 'sympathy', FORWARD),
  item(30, 'I jump into things without thinking.', 'conscientiousness', 'cautiousness', REVERSED),
  item(31, 'I fear for the worst.', 'neuroticism', 'anxiety', FORWARD),
  item(32, 'I feel comfortable around people.', 'extraversion', 'friendliness', FORWARD),
  item(33, 'I enjoy wild flights of fantasy.', 'openness', 'imagination', FORWARD),
  item(34, 'I believe that others have good intentions.', 'agreeableness', 'trust', FORWARD),
  item(35, 'I excel in what I do.', 'conscientiousness', 'self_efficacy', FORWARD),
  item(36, 'I get irritated easily.', 'neuroticism', 'anger', FORWARD),
  item(37, 'I talk to a lot of different people at parties.', 'extraversion', 'gregariousness', FORWARD),
  item(38, 'I see beauty in things that others might not notice.', 'openness', 'artistic_interests', FORWARD),
  item(39, 'I cheat to get ahead.', 'agreeableness', 'morality', REVERSED),
  item(40, 'I often forget to put things back in their proper place.', 'conscientiousness', 'orderliness', REVERSED),
  item(41, 'I dislike myself.', 'neuroticism', 'depression', FORWARD),
  item(42, 'I try to lead others.', 'extraversion', 'assertiveness', FORWARD),
  item(43, "I feel others' emotions.", 'openness', 'emotionality', FORWARD),
  item(44, 'I am concerned about others.', 'agreeableness', 'altruism', FORWARD),
  item(45, 'I tell the truth.', 'conscientiousness', 'dutifulness', FORWARD),
  item(46, 'I am afraid to draw attention to myself.', 'neuroticism', 'self_consciousness', FORWARD),
  item(47, 'I am always on the go.', 'extraversion', 'activity_level', FORWARD),
  item(48, 'I prefer to stick with things that I know.', 'openness', 'adventurousness', REVERSED),
  item(49, 'I yell at people.', 'agreeableness', 'cooperation', REVERSED),
  item(50, "I do more than what's expected of me.", 'conscientiousness', 'achievement_striving', FORWARD),
  item(51, 'I rarely overindulge.', 'neuroticism', 'immoderation', REVERSED),
  item(52, 'I seek adventure.', 'extraversion', 'excitement_seeking', FORWARD),
  item(53, 'I avoid philosophical discussions.', 'openness', 'intellect', REVERSED),
  item(54, 'I think highly of myself.', 'agreeableness', 'modesty', REVERSED),
  item(55, 'I carry out my plans.', 'conscientiousness', 'self_discipline', FORWARD),
  item(56, 'I become overwhelmed by events.', 'neuroticism', 'vulnerability', FORWARD),
  item(57, 'I have a lot of fun.', 'extraversion', 'cheerfulness', FORWARD),
  item(58, 'I believe that there is no absolute right or wrong.', 'openness', 'liberalism', FORWARD),
  item(59, 'I feel sympathy for those who are worse off than myself.', 'agreeableness', 'sympathy', FORWARD),
  item(60, 'I make rash decisions.', 'conscientiousness', 'cautiousness', REVERSED),
  item(61, 'I am afraid of many things.', 'neuroticism', 'anxiety', FORWARD),
  item(62, 'I avoid contacts with others.', 'extraversion', 'friendliness', REVERSED),
  item(63, 'I love to daydream.', 'openness', 'imagination', FORWARD),
  item(64, 'I trust what people say.', 'agreeableness', 'trust', FORWARD),
  item(65, 'I handle tasks smoothly.', 'conscientiousness', 'self_efficacy', FORWARD),
  item(66, 'I lose my temper.', 'neuroticism', 'anger', FORWARD),
  item(67, 'I prefer to be alone.', 'extraversion', 'gregariousness', REVERSED),
  item(68, 'I do not like poetry.', 'openness', 'artistic_interests', REVERSED),
  item(69, 'I take advantage of others.', 'agreeableness', 'morality', REVERSED),
  item(70, 'I leave a mess in my room.', 'conscientiousness', 'orderliness', REVERSED),
  item(71, 'I am often down in the dumps.', 'neuroticism', 'depression', FORWARD),
  item(72, 'I take control of things.', 'extraversion', 'assertiveness', FORWARD),
  item(73, 'I rarely notice my emotional reactions.', 'openness', 'emotionality', REVERSED),
  item(74, 'I am indifferent to the feelings of others.', 'agreeableness', 'altruism', REVERSED),
  item(75, 'I break rules.', 'conscientiousness', 'dutifulness', REVERSED),
  item(76, 'I only feel comfortable with friends.', 'neuroticism', 'self_consciousness', FORWARD),
  item(77, 'I do a lot in my spare time.', 'extraversion', 'activity_level', FORWARD),
  item(78, 'I dislike changes.', 'openness', 'adventurousness', REVERSED),
  item(79, 'I insult people.', 'agreeableness', 'cooperation', REVERSED),
  item(80, 'I do just enough work to get by.', 'conscientiousness', 'achievement_striving', REVERSED),
  item(81, 'I easily resist temptations.', 'neuroticism', 'immoderation', REVERSED),
  item(82, 'I enjoy being reckless.', 'extraversion', 'excitement_seeking', FORWARD),
  item(83, 'I have difficulty understanding abstract ideas.', 'openness', 'intellect', REVERSED),
  item(84, 'I have a high opinion of myself.', 'agreeableness', 'modesty', REVERSED),
  item(85, 'I waste my time.', 'conscientiousness', 'self_discipline', REVERSED),
  item(86, "I feel that I'm unable to deal with things.", 'neuroticism', 'vulnerability', FORWARD),
  item(87, 'I love life.', 'extraversion', 'cheerfulness', FORWARD),
  item(88, 'I tend to vote for conservative political candidates.', 'openness', 'liberalism', REVERSED),
  item(89, "I am not interested in other people's problems.", 'agreeableness', 'sympathy', REVERSED),
  item(90, 'I rush into things.', 'conscientiousness', 'cautiousness', REVERSED),
  item(91, 'I get stressed out easily.', 'neuroticism', 'anxiety', FORWARD),
  item(92, 'I keep others at a distance.', 'extraversion', 'friendliness', REVERSED),
  item(93, 'I like to get lost in thought.', 'openness', 'imagination', FORWARD),
  item(94, 'I distrust people.', 'agreeableness', 'trust', REVERSED),
  item(95, 'I know how to get things done.', 'conscientiousness', 'self_efficacy', FORWARD),
  item(96, 'I am not easily annoyed.', 'neuroticism', 'anger', REVERSED),
  item(97, 'I avoid crowds.', 'extraversion', 'gregariousness', REVERSED),
  item(98, 'I do not enjoy going to art museums.', 'openness', 'artistic_interests', REVERSED),
  item(99, "I obstruct others' plans.", 'agreeableness', 'morality', REVERSED),
  item(100, 'I leave my belongings around.', 'conscientiousness', 'orderliness', REVERSED),
  item(101, 'I feel comfortable with myself.', 'neuroticism', 'depression', REVERSED),
  item(102, 'I wait for others to lead the way.', 'extraversion', 'assertiveness', REVERSED),
  item(103, "I don't understand people who get emotional.", 'openness', 'emotionality', REVERSED),
  item(104, 'I take no time for others.', 'agreeableness', 'altruism', REVERSED),
  item(105, 'I break my promises.', 'conscientiousness', 'dutifulness', REVERSED),
  item(106, 'I am not bothered by difficult social situations.', 'neuroticism', 'self_consciousness', REVERSED),
  item(107, 'I like to take it easy.', 'extraversion', 'activity_level', REVERSED),
  item(108, 'I am attached to conventional ways.', 'openness', 'adventurousness', REVERSED),
  item(109, 'I get back at others.', 'agreeableness', 'cooperation', REVERSED),
  item(110, 'I put little time and effort into my work.', 'conscientiousness', 'achievement_striving', REVERSED),
  item(111, 'I am able to control my cravings.', 'neuroticism', 'immoderation', REVERSED),
  item(112, 'I act wild and crazy.', 'extraversion', 'excitement_seeking', FORWARD),
  item(113, 'I am not interested in theoretical discussions.', 'openness', 'intellect', REVERSED),
  item(114, 'I boast about my virtues.', 'agreeableness', 'modesty', REVERSED),
  item(115, 'I have difficulty starting tasks.', 'conscientiousness', 'self_discipline', REVERSED),
  item(116, 'I remain calm under pressure.', 'neuroticism', 'vulnerability', REVERSED),
  item(117, 'I look at the bright side of life.', 'extraversion', 'cheerfulness', FORWARD),
  item(118, 'I believe that we should be tough on crime.', 'openness', 'liberalism', REVERSED),
  item(119, 'I try not to think about the needy.', 'agreeableness', 'sympathy', REVERSED),
  item(120, 'I act without thinking.', 'conscientiousness', 'cautiousness', REVERSED),
];

const questionsById = new Map(questions.map((q) => [q.id, q]));

/** Look up a question by its id (1-120). */
export const getQuestionById = (id: number): Question | undefined =>
  questionsById.get(id);
