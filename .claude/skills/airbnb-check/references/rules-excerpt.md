# airbnb README 원문 발췌 (AI 판단 항목)

줄 앞의 숫자는 README.md의 원래 줄 번호다.

### 3.2

178:   - [3.2](#es6-computed-properties) Use computed property names when creating objects with dynamic property names.
179: 
180:     > Why? They allow you to define all the properties of an object in one place.
181: 
182:     ```javascript
183: 
184:     function getKey(k) {
185:       return `a key named ${k}`;
186:     }
187: 
188:     // bad
189:     const obj = {
190:       id: 5,
191:       name: 'San Francisco',
192:     };
193:     obj[getKey('enabled')] = true;
194: 
195:     // good
196:     const obj = {
197:       id: 5,
198:       name: 'San Francisco',
199:       [getKey('enabled')]: true,
200:     };
201:     ```

### 4.3

371:   - [4.3](#es6-array-spreads) Use array spreads `...` to copy arrays.
372: 
373:     ```javascript
374:     // bad
375:     const len = items.length;
376:     const itemsCopy = [];
377:     let i;
378: 
379:     for (i = 0; i < len; i += 1) {
380:       itemsCopy[i] = items[i];
381:     }
382: 
383:     // good
384:     const itemsCopy = [...items];
385:     ```

### 4.4

389:   - [4.4](#arrays--from-iterable) To convert an iterable object to an array, use spreads `...` instead of [`Array.from`](https://developer.mozilla.org/en/docs/Web/JavaScript/Reference/Global_Objects/Array/from)
390: 
391:     ```javascript
392:     const foo = document.querySelectorAll('.foo');
393: 
394:     // good
395:     const nodes = Array.from(foo);
396: 
397:     // best
398:     const nodes = [...foo];
399:     ```

### 4.5

402:   - [4.5](#arrays--from-array-like) Use [`Array.from`](https://developer.mozilla.org/en/docs/Web/JavaScript/Reference/Global_Objects/Array/from) for converting an array-like object to an array.
403: 
404:     ```javascript
405:     const arrLike = { 0: 'foo', 1: 'bar', 2: 'baz', length: 3 };
406: 
407:     // bad
408:     const arr = Array.prototype.slice.call(arrLike);
409: 
410:     // good
411:     const arr = Array.from(arrLike);
412:     ```

### 5.3

552:   - [5.3](#destructuring--object-over-array) Use object destructuring for multiple return values, not array destructuring.
553: 
554:     > Why? You can add new properties over time or change the order of things without breaking call sites.
555: 
556:     ```javascript
557:     // bad
558:     function processInput(input) {
559:       // then a miracle occurs
560:       return [left, right, top, bottom];
561:     }
562: 
563:     // the caller needs to think about the order of return data
564:     const [left, __, top] = processInput(input);
565: 
566:     // good
567:     function processInput(input) {
568:       // then a miracle occurs
569:       return { left, right, top, bottom };
570:     }
571: 
572:     // the caller selects only the data they need
573:     const { left, top } = processInput(input);
574:     ```

### 6.2

595:   - [6.2](#strings--line-length) Strings that cause the line to go over 100 characters should not be written across multiple lines using string concatenation.
596: 
597:     > Why? Broken strings are painful to work with and make code less searchable.
598: 
599:     ```javascript
600:     // bad
601:     const errorMessage = 'This is a super long error that was thrown because \
602:     of Batman. When you stop to think about how Batman had anything to do \
603:     with this, you would get nowhere \
604:     fast.';
605: 
606:     // bad
607:     const errorMessage = 'This is a super long error that was thrown because ' +
608:       'of Batman. When you stop to think about how Batman had anything to do ' +
609:       'with this, you would get nowhere fast.';
610: 
611:     // good
612:     const errorMessage = 'This is a super long error that was thrown because of Batman. When you stop to think about how Batman had anything to do with this, you would get nowhere fast.';
613:     ```

### 13.3

1677:   - [13.3](#variables--const-let-group) Group all your `const`s and then group all your `let`s.
1678: 
1679:     > Why? This is helpful when later on you might need to assign a variable depending on one of the previously assigned variables.
1680: 
1681:     ```javascript
1682:     // bad
1683:     let i, len, dragonball,
1684:         items = getItems(),
1685:         goSportsTeam = true;
1686: 
1687:     // bad
1688:     let i;
1689:     const items = getItems();
1690:     let dragonball;
1691:     const goSportsTeam = true;
1692:     let len;
1693: 
1694:     // good
1695:     const goSportsTeam = true;
1696:     const items = getItems();
1697:     let dragonball;
1698:     let i;
1699:     let length;
1700:     ```

### 13.4

1703:   - [13.4](#variables--define-where-used) Assign variables where you need them, but place them in a reasonable place.
1704: 
1705:     > Why? `let` and `const` are block scoped and not function scoped.
1706: 
1707:     ```javascript
1708:     // bad - unnecessary function call
1709:     function checkName(hasName) {
1710:       const name = getName();
1711: 
1712:       if (hasName === 'test') {
1713:         return false;
1714:       }
1715: 
1716:       if (name === 'test') {
1717:         this.setName('');
1718:         return false;
1719:       }
1720: 
1721:       return name;
1722:     }
1723: 
1724:     // good
1725:     function checkName(hasName) {
1726:       if (hasName === 'test') {
1727:         return false;
1728:       }
1729: 
1730:       const name = getName();
1731: 
1732:       if (name === 'test') {
1733:         this.setName('');
1734:         return false;
1735:       }
1736: 
1737:       return name;
1738:     }
1739:     ```

### 18.5

2533:   - [18.5](#comments--fixme) Use `// FIXME:` to annotate problems.
2534: 
2535:     ```javascript
2536:     class Calculator extends Abacus {
2537:       constructor() {
2538:         super();
2539: 
2540:         // FIXME: shouldn’t use a global here
2541:         total = 0;
2542:       }
2543:     }
2544:     ```

### 18.6

2547:   - [18.6](#comments--todo) Use `// TODO:` to annotate solutions to problems.
2548: 
2549:     ```javascript
2550:     class Calculator extends Abacus {
2551:       constructor() {
2552:         super();
2553: 
2554:         // TODO: total should be configurable by an options param
2555:         this.total = 0;
2556:       }
2557:     }
2558:     ```

### 22.1

3250:   - [22.1](#coercion--explicit) Perform type coercion at the beginning of the statement.

### 23.7

3479:   - [23.7](#naming--camelCase-default-export) Use camelCase when you export-default a function. Your filename should be identical to your function’s name.
3480: 
3481:     ```javascript
3482:     function makeStyleGuide() {
3483:       // ...
3484:     }
3485: 
3486:     export default makeStyleGuide;
3487:     ```

### 23.8

3490:   - [23.8](#naming--PascalCase-singleton) Use PascalCase when you export a constructor / class / singleton / function library / bare object.
3491: 
3492:     ```javascript
3493:     const AirbnbStyleGuide = {
3494:       es6: {
3495:       },
3496:     };
3497: 
3498:     export default AirbnbStyleGuide;
3499:     ```

### 23.9

3502:   - [23.9](#naming--Acronyms-and-Initialisms) Acronyms and initialisms should always be all uppercased, or all lowercased.
3503: 
3504:     > Why? Names are for readability, not to appease a computer algorithm.
3505: 
3506:     ```javascript
3507:     // bad
3508:     import SmsContainer from './containers/SmsContainer';
3509: 
3510:     // bad
3511:     const HttpRequests = [
3512:       // ...
3513:     ];
3514: 
3515:     // good
3516:     import SMSContainer from './containers/SMSContainer';
3517: 
3518:     // good
3519:     const HTTPRequests = [
3520:       // ...
3521:     ];
3522: 
3523:     // also good
3524:     const httpRequests = [
3525:       // ...
3526:     ];
3527: 
3528:     // best
3529:     import TextMessageContainer from './containers/TextMessageContainer';
3530: 
3531:     // best
3532:     const requests = [
3533:       // ...
3534:     ];
3535:     ```

### 24.3

3610:   - [24.3](#accessors--boolean-prefix) If the property/method is a `boolean`, use `isVal()` or `hasVal()`.
3611: 
3612:     ```javascript
3613:     // bad
3614:     if (!dragon.age()) {
3615:       return false;
3616:     }
3617: 
3618:     // good
3619:     if (!dragon.hasAge()) {
3620:       return false;
3621:     }
3622:     ```

### 24.4

3625:   - [24.4](#accessors--consistent) It’s okay to create `get()` and `set()` functions, but be consistent.
3626: 
3627:     ```javascript
3628:     class Jedi {
3629:       constructor(options = {}) {
3630:         const lightsaber = options.lightsaber || 'blue';
3631:         this.set('lightsaber', lightsaber);
3632:       }
3633: 
3634:       set(key, val) {
3635:         this[key] = val;
3636:       }
3637: 
3638:       get(key) {
3639:         return this[key];
3640:       }
3641:     }
3642:     ```

### 25.1

3649:   - [25.1](#events--hash) When attaching data payloads to events (whether DOM events or something more proprietary like Backbone events), pass an object literal (also known as a "hash") instead of a raw value. This allows a subsequent contributor to add more data to the event payload without finding and updating every handler for the event. For example, instead of:
3650: 
3651:     ```javascript
3652:     // bad
3653:     $(this).trigger('listingUpdated', listing.id);
3654: 
3655:     // ...
3656: 
3657:     $(this).on('listingUpdated', (e, listingID) => {
3658:       // do something with listingID
3659:     });
3660:     ```
3661: 
3662:     prefer:
3663: 
3664:     ```javascript
3665:     // good
3666:     $(this).trigger('listingUpdated', { listingID: listing.id });
3667: 
3668:     // ...
3669: 
3670:     $(this).on('listingUpdated', (e, data) => {
3671:       // do something with data.listingID
3672:     });
3673:     ```
