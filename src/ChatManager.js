import { FlxGroup } from './flixel/FlxGroup.js';
import { FlxSprite } from './flixel/FlxSprite.js';
import { Resource } from './Resource.js';
import { Util } from './Util.js';
import { ScrollText } from './ScrollText.js';

export class ChatManager extends FlxGroup {
    static m_top_0 = [
        { id: 0, msg: "Hello class. Did everyone do the assigned reading?" },
        { id: 0, msg: "Let's do attendance. Say present when called." },
        { id: 0, msg: "Can someone read this passage for us?" },
        { id: 0, msg: "There's going to be a quiz about this." },
        { id: 0, msg: "Everyone please flip to chapter 2." },
        { id: 0, msg: "Can anyone explain what the author meant here?" },
        { id: 0, msg: "I hope you brought your textbooks today." },
        { id: 0, msg: "Who's making that noise?" },

        { id: 1, msg: "lol i farted" },
        { id: 1, msg: "do you smell something?" },
        { id: 1, msg: "Zzzz....Zzzz....Zzz....." },
        { id: 1, msg: "pull my finger" },
        { id: 1, msg: "i totally forgot to shower today" },
        { id: 1, msg: "ive got tater tots in my pocket" },
        { id: 1, msg: "hey man you got a tissue??" },
        { id: 1, msg: "doorknob cherry!!!" },

        { id: 2, msg: "420 blaze it smoke weed erryday" },
        { id: 2, msg: "tupac lives" },
        { id: 2, msg: "u can't get high off a plant its all natural" },
        { id: 2, msg: "yo whaaaaaaaaaaaaaaat" },
        { id: 2, msg: "LEGALIZE IT" },
        { id: 2, msg: "hey mang pass da vape" },
        { id: 2, msg: "hey hey hey hey...smoke weed every day" },
        { id: 2, msg: "ne1 else really hungry right now too???" },

        { id: 3, msg: "u wot m8?" },
        { id: 3, msg: "do you even lift bro" },
        { id: 3, msg: "gotta eat big to get big cmon" },
        { id: 3, msg: "creatine ain't a drug" },
        { id: 3, msg: "tfw no gf" },
        { id: 3, msg: "do SS + GOMAD lel" },
        { id: 3, msg: "scooby pls go" },
        { id: 3, msg: "rip lyl she did nothing wrong" },
        { id: 3, msg: "this cardio's killin my GAINS" }
    ];

    static m_top_1 = [
        { id: 0, msg: "Hello class. Did everyone do the assigned reading?" },
        { id: 0, msg: "Let's do attendance. Say present when called." },
        { id: 0, msg: "Can someone read this passage for us?" },
        { id: 0, msg: "There's going to be a quiz about this." },
        { id: 0, msg: "Everyone please flip to chapter 2." },
        { id: 0, msg: "Can anyone explain to us what the author meant here?" },
        { id: 0, msg: "I hope you brought your textbooks today." },
        { id: 0, msg: "Who's making that noise?" },

        { id: 2, msg: "420 blaze it smoke weed erryday" },
        { id: 2, msg: "tupac lives" },
        { id: 2, msg: "u can't get high off a plant its all natural" },
        { id: 2, msg: "yo whaaaaaaaaaaaaaaat" },
        { id: 2, msg: "LEGALIZE IT" },
        { id: 2, msg: "hey mang pass da vape" },
        { id: 2, msg: "hey hey hey hey...smoke weed every day" },
        { id: 2, msg: "ne1 else really hungry right now too???" },

        { id: 3, msg: "u wot m8?" },
        { id: 3, msg: "do you even lift bro" },
        { id: 3, msg: "gotta eat big to get big cmon" },
        { id: 3, msg: "creatine ain't a drug" },
        { id: 3, msg: "tfw no gf" },
        { id: 3, msg: "do SS + GOMAD lel" },
        { id: 3, msg: "scooby pls go" },
        { id: 3, msg: "rip lyl she did nothing wrong" },
        { id: 3, msg: "this cardio's killin my GAINS" }
    ];

    static m_top_2 = [
        { id: 0, msg: "Hello class. Did everyone do the assigned reading?" },
        { id: 0, msg: "Let's do attendance. Say present when called." },
        { id: 0, msg: "Can someone read this passage for us?" },
        { id: 0, msg: "There's going to be a quiz about this." },
        { id: 0, msg: "Everyone please flip to chapter 2." },
        { id: 0, msg: "Can anyone explain to us what the author meant here?" },
        { id: 0, msg: "I hope you brought your textbooks today." },
        { id: 0, msg: "Who's making that noise?" },

        { id: 3, msg: "u wot m8?" },
        { id: 3, msg: "do you even lift bro" },
        { id: 3, msg: "gotta eat big to get big cmon" },
        { id: 3, msg: "creatine ain't a drug" },
        { id: 3, msg: "tfw no gf" },
        { id: 3, msg: "do SS + GOMAD lel" },
        { id: 3, msg: "scooby pls go" },
        { id: 3, msg: "rip lyl she did nothing wrong" },
        { id: 3, msg: "this cardio's killin my GAINS" }
    ];

    static m_boss_0 = [
        { id: 1, msg: "oh man i really gotta go to the bathroom" },
        { id: 1, msg: "lol i farted" },
        { id: 1, msg: "do you smell something?" },
        { id: 1, msg: "Zzzz....Zzzz....Zzz....." },
        { id: 1, msg: "pull my finger" },
        { id: 1, msg: "i totally forgot to shower today" },
        { id: 1, msg: "ive got tater tots in my pocket" },
        { id: 1, msg: "hey man you got a tissue??" },
        { id: 1, msg: "doorknob cherry!!!" }
    ];

    static m_boss_1 = [
        { id: 2, msg: "hey mang hapy 420 jus b urself" },
        { id: 2, msg: "420 blaze it smoke weed erryday" },
        { id: 2, msg: "tupac lives" },
        { id: 2, msg: "u can't get high off a plant its all natural" },
        { id: 2, msg: "yo whaaaaaaaaaaaaaaat" },
        { id: 2, msg: "LEGALIZE IT" },
        { id: 2, msg: "hey mang pass da vape" },
        { id: 2, msg: "hey hey hey hey...smoke weed every day" },
        { id: 2, msg: "ne1 else really hungry right now too???" }
    ];

    static m_boss_2 = [
        { id: 3, msg: "u preparing 4 a trip to snap city LEL CROSSFIT" },
        { id: 3, msg: "u wot m8?" },
        { id: 3, msg: "do you even lift bro" },
        { id: 3, msg: "gotta eat big to get big cmon" },
        { id: 3, msg: "creatine ain't a drug" },
        { id: 3, msg: "tfw no gf" },
        { id: 3, msg: "do SS + GOMAD lel" },
        { id: 3, msg: "scooby pls go" },
        { id: 3, msg: "rip lyl she did nothing wrong" },
        { id: 3, msg: "this cardio's killin my GAINS" }
    ];

    static _inst = null;

    constructor() {
        super();

        this._teacher_sprite = new FlxSprite(0, 354);
        this._snakeboss_sprite = new FlxSprite(0, 354);
        this._spider_sprite = new FlxSprite(0, 354);
        this._fireboss_sprite = new FlxSprite(0, 354);

        this._chat_cover = new FlxSprite(0, 500 - 30, Resource.CHAT_COVER);
        this.add(this._chat_cover);

        this._teacher_sprite.loadGraphic(Resource.CHAT_TEACHER_SS, true, false, 120, 146);
        this._teacher_sprite.addAnimation("chat", [0, 1], 10);
        this._teacher_sprite.play("chat");
        this._teacher_sprite.alpha = 0.8;

        this._fireboss_sprite.loadGraphic(Resource.CHAT_FIREBOSS_SS, true, false, 120, 146);
        this._fireboss_sprite.addAnimation("chat", [0, 1], 10);
        this._fireboss_sprite.addAnimation("chat_angry", [2, 3], 10);
        this._fireboss_sprite.play("chat");
        this._fireboss_sprite.alpha = 0.8;

        this._snakeboss_sprite.loadGraphic(Resource.CHAT_SNAKEBOSS_SS, true, false, 120, 146);
        this._snakeboss_sprite.addAnimation("chat", [0, 1], 10);
        this._snakeboss_sprite.addAnimation("chat_angry", [2, 3], 10);
        this._snakeboss_sprite.play("chat");
        this._snakeboss_sprite.alpha = 0.8;

        this._spider_sprite.loadGraphic(Resource.CHAT_SPIDERBOSS_SS, true, false, 120, 146);
        this._spider_sprite.addAnimation("chat", [0, 1], 10);
        this._spider_sprite.addAnimation("chat_angry", [2, 3], 10);
        this._spider_sprite.play("chat");
        this._spider_sprite.alpha = 0.8;

        this._text = Util.cons_text(125, 473, "", 0xFFFFFF, 20, 1000);
        this.add(this._text);

        this._text_scroll = new ScrollText(this._text, "", 5);
        this._cur_sprite = this._teacher_sprite;
        this.add(this._cur_sprite);

        this._has_set_angry = false;
        this._chat_cover_vis_mlt = 1;
        this._spd = 100;
        this._use_messages = null;
        this._ct = 0;
    }

    set_angry() {
        if (!this._has_set_angry) {
            this._has_set_angry = true;
            this._fireboss_sprite.play("chat_angry");
            this._snakeboss_sprite.play("chat_angry");
            this._spider_sprite.play("chat_angry");
        }
    }

    show_back(t) {
        if (t) {
            this._chat_cover_vis_mlt = 1;
            this._text.x = 125;
            this._text.y = 473;
        } else {
            this._chat_cover_vis_mlt = 0;
            this._text.x = 105;
            this._text.y = 453;
        }
        this._text_scroll.load("");
        this._update();
    }

    _update() {
        if (this._use_messages === null) {
            this.pick_message_set(ChatManager.m_top_0);
        }
        if (this._text_scroll.finished()) {
            this._ct--;
            if (this._ct <= 60) {
                this._cur_sprite.alpha -= 0.1;
                this._chat_cover.alpha -= 0.1;
                this._text.alpha -= 0.1;
                this._chat_cover.alpha *= this._chat_cover_vis_mlt;
                if (this._ct <= 0) {
                    this.pick_new_message(this._use_messages);
                }
            }
        } else {
            this._cur_sprite.alpha = 1;
            this._chat_cover.alpha = 1;
            this._text.alpha = 1;
            this._ct = this._spd + Util.float_random(-50, 50);
            this._text_scroll._update();
            this._chat_cover.alpha *= this._chat_cover_vis_mlt;
        }
    }

    pick_message_set(msg) {
        this._use_messages = msg;
        this.pick_new_message(msg, 0);
    }

    pick_new_message(msg, ct = -1) {
        let tar;
        if (ct === -1) {
            tar = msg[Math.floor(Math.random() * msg.length)];
        } else {
            tar = msg[ct];
        }
        this._text_scroll.load(tar.msg);
        this.remove(this._cur_sprite);
        this._cur_sprite = [
            this._teacher_sprite,
            this._snakeboss_sprite,
            this._spider_sprite,
            this._fireboss_sprite
        ][tar.id];
        this.add(this._cur_sprite);
    }
}
