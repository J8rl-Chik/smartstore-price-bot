// 참고 페이지: https://search.shopping.naver.com/catalog/60675915720
const sellerItemsHTML = `<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=c6rjLhKqDJpUfcw6vgXaef%2F%2F%2Fw%3D%3DsUIeW6RQDmga4rkqI7nCRwZQzGEvnTmyVG2%2BzXMoxVp4ywcC3hJYrtstS3%2B0mBpvNGtMFK2tkbg4vui8mbtYBovbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6P4whO56lFyg7NWf2rOhA9CLPYNbg46ryWot0TOyfxBzXIcW71fXTYuc5ubxH8uxdRmnYdpWhteKU28apHiFXgmZXq9LEnszjB7iKzq4DnMTE3okAMctqz97j7s3mnIAPcye%2F%2F%2Fr%2BtVTQo%2FYHeHNxpncysxcDZrQLSIx9ieaFi8z%2FJuF7q8QamWu6884tJ%2BuwffOL%2FNzzAXADKUXYAtGUjMH2hsr2asz5m2RBA3XNP%2B1KNkKzCFhn1lt5lZGE6QGTa%2BpHa6ewb0%2FDpcGez9%2B2Mll5rQ2oqgtBqt%2FsngwUA5GJ7ux3nDLM2NObkCh%2BQfruQHWVakD765S7dGUhjDcX2a%2FvOd3uq9XJYYFxoKMQ%2BWNYLDhjWw1MUggrO2QX8yp8vxkRKHYbucHKikKn1dw1r27%2BLJTDVoPukULOUdXQ2hF67oiRe5AyqoL39VJBFvq88Epp9%2Bn1OFqb4vyrWeSAUZZlVFdmJw6narjrAWlCmqV6D8PTH4%2FIOdP33QTQuZ7CtI7pJ0iAgh4EcVIGiumfpfuhj0LVw2EGiwGukdEMpRJyDc13mDfw2R50LLGPPL44nEKWccgDFIbOIHBqGp2sOqftURRU8iUBptGi8cro6ns%3D&amp;nvMid=45419418030&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="45419418030" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="1" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;[마몽드] 민트 포어 클리어 클렌징밤 100ml 110652836&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;16000&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;NORMAL&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=c6rjLhKqDJpUfcw6vgXaef%2F%2F%2Fw%3D%3DsUIeW6RQDmga4rkqI7nCRwZQzGEvnTmyVG2%2BzXMoxVp4ywcC3hJYrtstS3%2B0mBpvNGtMFK2tkbg4vui8mbtYBovbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6P4whO56lFyg7NWf2rOhA9CLPYNbg46ryWot0TOyfxBzXIcW71fXTYuc5ubxH8uxdRmnYdpWhteKU28apHiFXgmZXq9LEnszjB7iKzq4DnMTE3okAMctqz97j7s3mnIAPcye%2F%2F%2Fr%2BtVTQo%2FYHeHNxpncysxcDZrQLSIx9ieaFi8z%2FJuF7q8QamWu6884tJ%2BuwffOL%2FNzzAXADKUXYAtGUjMH2hsr2asz5m2RBA3XNP%2B1KNkKzCFhn1lt5lZGE6QGTa%2BpHa6ewb0%2FDpcGez9%2B2Mll5rQ2oqgtBqt%2FsngwUA5GJ7ux3nDLM2NObkCh%2BQfruQHWVakD765S7dGUhjDcX2a%2FvOd3uq9XJYYFxoKMQ%2BWNYLDhjWw1MUggrO2QX8yp8vxkRKHYbucHKikKn1dw1r27%2BLJTDVoPukULOUdXQ2hF67oiRe5AyqoL39VJBFvq88Epp9%2Bn1OFqb4vyrWeSAUZZlVFdmJw6narjrAWlCmqV6D8PTH4%2FIOdP33QTQuZ7CtI7pJ0iAgh4EcVIGiumfpfuhj0LVw2EGiwGukdEMpRJyDc13mDfw2R50LLGPPL44nEKWccgDFIbOIHBqGp2sOqftURRU8iUBptGi8cro6ns%3D&amp;nvMid=45419418030&amp;catId=50022419&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="204973" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;CPS&quot;},{&quot;key&quot;:&quot;agency_no&quot;,&quot;value&quot;:&quot;206&quot;}]"><span class="blind">[마몽드] 민트 포어 클리어 클렌징밤 100ml 110652836\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC"><span class="product_name__ICxMt">무신사</span></div>
         <div class="product_detail_info__9TVzi">[마몽드] 민트 포어 클리어 클렌징밤 100ml 110652836</div>
         <div class="product_delivery_info__XiQYY"></div>
         <div class="sellerReviewSummary_review_summary__KA__j">
            <div class="sellerReviewSummary_star_area__cgrZv">
               <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerReviewSummary_svg_star__l2jxH">
                  <path fill="#FF3D25" fill-rule="evenodd" d="m6.3 5.854-.39.005-3.487.047c-.405.005-.578.487-.26.723l3.086 2.289-.109.34-.99 3.131c-.116.364.318.664.653.451l3.196-2.03.311.197 2.885 1.833c.335.213.769-.087.653-.451L10.75 8.918l.297-.22 2.788-2.07c.318-.235.145-.717-.26-.722l-3.877-.052L8.406 2.36c-.135-.362-.68-.362-.813 0z" clip-rule="evenodd"></path>
               </svg>
               <span class="blind">평점</span><em class="sellerReviewSummary_score___nDSA">4.8</em>
            </div>
            <span class="sellerReviewSummary_count___KPNX">리뷰 \x3C!-- -->360</span>
         </div>
      </div>
      <div class="product_price_area__S9nB5 product_is_lowest_price__V5jGr product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><span class="product_prefixer__zH01q">최저</span><strong class="product_num__2YQYi">16,000</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>무료
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE">
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">이벤트</span></div>
      </div>
      <button type="button" class="sellerBenefitArea_btn_detail__QprRp _nlog_click" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-area="prc.dtl" data-shp-area-type="action" data-shp-area-id="dtl">
         <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerBenefitArea_svg_arrow__rfJHN">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="m3 10.333 5-5 5 5"></path>
         </svg>
         <span class="blind">상세정보 펼쳐보기</span>
      </button>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=J%2FmHQL0bHrcuc5%2F5SVpV%2Ff%2F%2F%2Fw%3D%3DsSH0chtHM8aH43e1o6%2BGNFaxNapN0cgBgw9K7A7gRn99%2FKNZyX7pXV2f95s13YvHppfRV8IjmXynxkE4OB9vwlll56K%2FICAdvauSFKPgiNw%2FRALswUlZLreS%2BODKX1SL9SAsHKzlkTc2SuzBsh2DnEFkYIyVIFWQaynYqYW1oM%2BYOJ6RU6MZ%2FI3t0INYBJRNj%2B1O1CteBbPuddmU4IFHsKiwFweyc7TIVDYRPGCYoOeD3EK2z4lnYLrE%2F6KLdSbbxdJ4PieRSrr5ENjvRNEUfwXO%2F4KdTGm02EfTsMDdsX%2B3L%2Fowdnq7%2Fmfq67OVRzok0PaMaZSiq6KBIp7QZaByu2qUFVGdcHg8UsAl2ID6C%2FSyTzQsj3YVr63w3BelVWsiQMNUTA1g%2BttbPe7eFM9Zyq61SMu945hDWPp2bWrdcywikFmo3pkVYlUby7bf0M3o6QeD0oNr4G714yeqOJTC7ptjnV3WaqLraORCg31RXo9ocSCiMrfGEtLJOVo8W%2FHH1%2BTW4381Y6xCAr7MA5s9l8ILmHcEv8n5QHvXGbjJaQBA2ta9OF8cltbdPVIWNCc8OMQ1NSInJDcxeWJwpRkcPR869C1ExeQLSjmPXTwsePs4XNR4SeABSzc53uiScnVzv%2BvEGG5%2FYCJ0M6vseFcBipw%3D%3D&amp;nvMid=60664328486&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="60664328486" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="2" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;마몽드 민트 포어 클리어 클렌징 밤 100mL&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;17700&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;NORMAL&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=J%2FmHQL0bHrcuc5%2F5SVpV%2Ff%2F%2F%2Fw%3D%3DsSH0chtHM8aH43e1o6%2BGNFaxNapN0cgBgw9K7A7gRn99%2FKNZyX7pXV2f95s13YvHppfRV8IjmXynxkE4OB9vwlll56K%2FICAdvauSFKPgiNw%2FRALswUlZLreS%2BODKX1SL9SAsHKzlkTc2SuzBsh2DnEFkYIyVIFWQaynYqYW1oM%2BYOJ6RU6MZ%2FI3t0INYBJRNj%2B1O1CteBbPuddmU4IFHsKiwFweyc7TIVDYRPGCYoOeD3EK2z4lnYLrE%2F6KLdSbbxdJ4PieRSrr5ENjvRNEUfwXO%2F4KdTGm02EfTsMDdsX%2B3L%2Fowdnq7%2Fmfq67OVRzok0PaMaZSiq6KBIp7QZaByu2qUFVGdcHg8UsAl2ID6C%2FSyTzQsj3YVr63w3BelVWsiQMNUTA1g%2BttbPe7eFM9Zyq61SMu945hDWPp2bWrdcywikFmo3pkVYlUby7bf0M3o6QeD0oNr4G714yeqOJTC7ptjnV3WaqLraORCg31RXo9ocSCiMrfGEtLJOVo8W%2FHH1%2BTW4381Y6xCAr7MA5s9l8ILmHcEv8n5QHvXGbjJaQBA2ta9OF8cltbdPVIWNCc8OMQ1NSInJDcxeWJwpRkcPR869C1ExeQLSjmPXTwsePs4XNR4SeABSzc53uiScnVzv%2BvEGG5%2FYCJ0M6vseFcBipw%3D%3D&amp;nvMid=60664328486&amp;catId=50022419&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="24" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;CPS&quot;},{&quot;key&quot;:&quot;agency_no&quot;,&quot;value&quot;:&quot;177&quot;}]"><span class="blind">마몽드 민트 포어 클리어 클렌징 밤 100mL\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC"><span class="product_name__ICxMt">G마켓</span></div>
         <div class="product_detail_info__9TVzi">마몽드 민트 포어 클리어 클렌징 밤 100mL</div>
         <div class="product_delivery_info__XiQYY"></div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">17,700</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>2,500원 포함
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE"></div>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=KSaIuZdGKccytDQ%2BK5SDhP%2F%2F%2Fw%3D%3DsGFFFaYdBZgEX%2BTSldfNPdgIMfkQNQyoyngKAQss18tLlxsYL9wloWtX%2BxEpohorpj1ZRMexSo8lNJ%2F8yYZ%2BRGfbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6JxfYBSrxU%2BHc8r%2BjyXxpORDfSDBvRkBad9fdnOvVrJEJTpbgCm1xty%2FrDm8j1b%2FESLzPJk5qjykmhhbPUs5%2B6Uod4BNOc%2Bz6C364q1to5BxVXemfpmeX70wC2wQT5nyibo9lIhVIFmQRDoR4vt7S%2Bh8pVY05VAPj1vV7H8dWgfLlXl9sPweiVSl1sJxxClHde%2FLklDdiTEUHDKYl2QebXothuvjgm0OkH1FPlPMZ%2FyjJKrzTpV1X6t%2B41xd%2FUAgx7VDhuf8S9LZtFTvln3Z34UhEpjZs3f40i%2FmeL%2F9iAcLZlRXaFyvqG30Qi0Q5%2FwtSUTwv4Yn5hTkCDCmAQ8NRe9364GLTWWZtOCyOat8Hle10SGBOss2h91UtSQY85IoTJgnvA4Q9fQ0925WZwujXrt5ugfyEaI0EB%2BEBSL%2FpAVmINN9RwalG9jaYNyWn%2FJbyN2EeEGZG3bkm7GfATsuEzJZVHZOD4zG%2BN4T2l10bBiI%3D&amp;nvMid=91210675573&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="91210675573" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="3" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;마몽드 민트 포어 클리어 클렌징밤 100ml 1개&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;18280&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;TODAY&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=KSaIuZdGKccytDQ%2BK5SDhP%2F%2F%2Fw%3D%3DsGFFFaYdBZgEX%2BTSldfNPdgIMfkQNQyoyngKAQss18tLlxsYL9wloWtX%2BxEpohorpj1ZRMexSo8lNJ%2F8yYZ%2BRGfbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6JxfYBSrxU%2BHc8r%2BjyXxpORDfSDBvRkBad9fdnOvVrJEJTpbgCm1xty%2FrDm8j1b%2FESLzPJk5qjykmhhbPUs5%2B6Uod4BNOc%2Bz6C364q1to5BxVXemfpmeX70wC2wQT5nyibo9lIhVIFmQRDoR4vt7S%2Bh8pVY05VAPj1vV7H8dWgfLlXl9sPweiVSl1sJxxClHde%2FLklDdiTEUHDKYl2QebXothuvjgm0OkH1FPlPMZ%2FyjJKrzTpV1X6t%2B41xd%2FUAgx7VDhuf8S9LZtFTvln3Z34UhEpjZs3f40i%2FmeL%2F9iAcLZlRXaFyvqG30Qi0Q5%2FwtSUTwv4Yn5hTkCDCmAQ8NRe9364GLTWWZtOCyOat8Hle10SGBOss2h91UtSQY85IoTJgnvA4Q9fQ0925WZwujXrt5ugfyEaI0EB%2BEBSL%2FpAVmINN9RwalG9jaYNyWn%2FJbyN2EeEGZG3bkm7GfATsuEzJZVHZOD4zG%2BN4T2l10bBiI%3D&amp;nvMid=91210675573&amp;catId=50022419&quot;},{&quot;key&quot;:&quot;chnl_prod_no&quot;,&quot;value&quot;:&quot;13666164665&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="5906656" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;SHOPN&quot;},{&quot;key&quot;:&quot;chnl_no&quot;,&quot;value&quot;:&quot;101535003&quot;}]"><span class="blind">마몽드 민트 포어 클리어 클렌징밤 100ml 1개\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC">
            <span class="product_name__ICxMt">아레스유통</span>
            <span class="product_icon_npay__e1IUX">
               <svg xmlns="http://www.w3.org/2000/svg" width="45" height="13" fill="none" viewBox="0 0 45 13" class="svg_npay">
                  <defs>
                     <linearGradient id="IconCommonNpayPlus_svg___R_schq6hqav5tbb_" x1=".5" x2="44.5" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset=".636" stop-color="#00BC55"></stop>
                        <stop offset=".819" stop-color="#0A9EFA"></stop>
                     </linearGradient>
                  </defs>
                  <path fill="url(#IconCommonNpayPlus_svg___R_schq6hqav5tbb_)" d="M.5 6.5A6.5 6.5 0 0 1 7 0h31a6.5 6.5 0 1 1 0 13H7A6.5 6.5 0 0 1 .5 6.5"></path>
                  <path fill="#fff" d="M6.993 2c1.192 0 2.335.474 3.178 1.318a4.503 4.503 0 0 1-1.458 7.34 4.49 4.49 0 0 1-4.897-.976A4.502 4.502 0 0 1 6.993 2m9.323 1.44a2.704 2.704 0 0 1 2.6 2.706 2.703 2.703 0 0 1-2.6 2.706 2.4 2.4 0 0 1-1.441-.455v1.904H13.5V3.556h1.328v.372a2.4 2.4 0 0 1 1.488-.489m12.177 6.86h-1.387l.956-2.137-2.3-4.605h1.422l1.53 3.149 1.386-3.15 1.4-.001zM22.27 3.44a2.4 2.4 0 0 1 1.488.488v-.372h1.328v5.18h-1.328v-.374a2.4 2.4 0 0 1-1.488.49 2.703 2.703 0 0 1-2.6-2.706 2.71 2.71 0 0 1 2.6-2.707M4.68 8.816h1.376V6.2l1.832 2.617h1.42V4.183H7.932V6.8L6.099 4.183h-1.42zM16.132 4.56c-.837 0-1.46.68-1.46 1.585h-.008c0 .903.631 1.586 1.468 1.586.836 0 1.467-.683 1.468-1.586 0-.902-.632-1.585-1.468-1.585m6.314 0c-.836 0-1.468.68-1.468 1.585s.632 1.586 1.468 1.586c.837 0 1.468-.683 1.468-1.586 0-.902-.623-1.585-1.459-1.585zm16.433 1.061V3H37.12v2.621H34.5V7.38h7V5.62zm-1.75 1.989L37.12 10h1.758V8.894c0-.834-.877-1.284-1.747-1.284"></path>
               </svg>
               <span class="blind">네이버페이 \x3C!-- -->플러스 \x3C!-- -->가맹점</span>
            </span>
         </div>
         <div class="product_detail_info__9TVzi">마몽드 민트 포어 클리어 클렌징밤 100ml 1개</div>
         <div class="product_delivery_info__XiQYY">
            <div class="deliveryBadge_fast_delivery__UHH09">
               <span class="deliveryBadge_type__8tVDQ">오늘출발</span>
               <div class="desc">15:00까지 주문 시</div>
            </div>
         </div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">18,280</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>무료
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE">
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">네이버페이 포인트 최대\x3C!-- -->&nbsp;<b>182</b>원 적립</span></div>
      </div>
      <button type="button" class="sellerBenefitArea_btn_detail__QprRp _nlog_click" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-area="prc.dtl" data-shp-area-type="action" data-shp-area-id="dtl">
         <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerBenefitArea_svg_arrow__rfJHN">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="m3 10.333 5-5 5 5"></path>
         </svg>
         <span class="blind">상세정보 펼쳐보기</span>
      </button>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=E6y3lTVz8sYUvVc2dHwaxf%2F%2F%2Fw%3D%3DsdyF9fVQikcVZaGVtDE3vaFTn87SKDtGK4%2B%2BTYemrgyXtxDA%2FLQEJ9KEo1e4DnQa6PrOX0c7WY7RlWvaLDEuIVBa6MmU4O%2FQOVPiz2CJ2cyEQWXFUY7WhTfex0B8c9C3ghliDAjZ%2BzjRdH8RGr8Y3J9Yrh%2BJXf3WHIps3ONNOY0hdRa1jeIJqIgnnLK479%2F5d1%2B%2FMnNFAzyxv8SrDdDF8qHCvZOL2gWsGoLygszFDCAS54J8UO7LDGXdPU9Do8oyM481i17nBS2baiYVLnWt4sAYN6WqpCps6i2E4eYHq%2FR2MHiYfkFSOHRGw4r%2Fq6PqkMNUTA1g%2BttbPe7eFM9Zyq%2BRZY4oKNhO1bBUanEztHkukFmo3pkVYlUby7bf0M3o6QeD0oNr4G714yeqOJTC7ptjnV3WaqLraORCg31RXo9pRi4gL3kcncEL3BEctIIS3hqFGberAOCqiR%2BuSx0qDha%2BpBDkXikFSmxB96hmCLGbGysRxytLp3P6DINsscR4yMQ1NSInJDcxeWJwpRkcPR2sixtDB1xW0W2kXHTwcZUXWiFDpXEAYE%2BV9XS7v9FBZgdc6OeunKE8mHtx9cBqiCw%3D%3D&amp;nvMid=91205681007&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="91205681007" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="4" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;마몽드 민트 포어 클리어 클렌징밤 100ml&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;18290&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;NORMAL&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=E6y3lTVz8sYUvVc2dHwaxf%2F%2F%2Fw%3D%3DsdyF9fVQikcVZaGVtDE3vaFTn87SKDtGK4%2B%2BTYemrgyXtxDA%2FLQEJ9KEo1e4DnQa6PrOX0c7WY7RlWvaLDEuIVBa6MmU4O%2FQOVPiz2CJ2cyEQWXFUY7WhTfex0B8c9C3ghliDAjZ%2BzjRdH8RGr8Y3J9Yrh%2BJXf3WHIps3ONNOY0hdRa1jeIJqIgnnLK479%2F5d1%2B%2FMnNFAzyxv8SrDdDF8qHCvZOL2gWsGoLygszFDCAS54J8UO7LDGXdPU9Do8oyM481i17nBS2baiYVLnWt4sAYN6WqpCps6i2E4eYHq%2FR2MHiYfkFSOHRGw4r%2Fq6PqkMNUTA1g%2BttbPe7eFM9Zyq%2BRZY4oKNhO1bBUanEztHkukFmo3pkVYlUby7bf0M3o6QeD0oNr4G714yeqOJTC7ptjnV3WaqLraORCg31RXo9pRi4gL3kcncEL3BEctIIS3hqFGberAOCqiR%2BuSx0qDha%2BpBDkXikFSmxB96hmCLGbGysRxytLp3P6DINsscR4yMQ1NSInJDcxeWJwpRkcPR2sixtDB1xW0W2kXHTwcZUXWiFDpXEAYE%2BV9XS7v9FBZgdc6OeunKE8mHtx9cBqiCw%3D%3D&amp;nvMid=91205681007&amp;catId=50022419&quot;},{&quot;key&quot;:&quot;chnl_prod_no&quot;,&quot;value&quot;:&quot;13661170166&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="12353502" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;SHOPN&quot;},{&quot;key&quot;:&quot;chnl_no&quot;,&quot;value&quot;:&quot;102752995&quot;}]"><span class="blind">마몽드 민트 포어 클리어 클렌징밤 100ml\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC">
            <span class="product_name__ICxMt">소마레</span>
            <span class="product_icon_npay__e1IUX">
               <svg xmlns="http://www.w3.org/2000/svg" width="45" height="13" fill="none" viewBox="0 0 45 13" class="svg_npay">
                  <defs>
                     <linearGradient id="IconCommonNpayPlus_svg___R_scia6hqav5tbb_" x1=".5" x2="44.5" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset=".636" stop-color="#00BC55"></stop>
                        <stop offset=".819" stop-color="#0A9EFA"></stop>
                     </linearGradient>
                  </defs>
                  <path fill="url(#IconCommonNpayPlus_svg___R_scia6hqav5tbb_)" d="M.5 6.5A6.5 6.5 0 0 1 7 0h31a6.5 6.5 0 1 1 0 13H7A6.5 6.5 0 0 1 .5 6.5"></path>
                  <path fill="#fff" d="M6.993 2c1.192 0 2.335.474 3.178 1.318a4.503 4.503 0 0 1-1.458 7.34 4.49 4.49 0 0 1-4.897-.976A4.502 4.502 0 0 1 6.993 2m9.323 1.44a2.704 2.704 0 0 1 2.6 2.706 2.703 2.703 0 0 1-2.6 2.706 2.4 2.4 0 0 1-1.441-.455v1.904H13.5V3.556h1.328v.372a2.4 2.4 0 0 1 1.488-.489m12.177 6.86h-1.387l.956-2.137-2.3-4.605h1.422l1.53 3.149 1.386-3.15 1.4-.001zM22.27 3.44a2.4 2.4 0 0 1 1.488.488v-.372h1.328v5.18h-1.328v-.374a2.4 2.4 0 0 1-1.488.49 2.703 2.703 0 0 1-2.6-2.706 2.71 2.71 0 0 1 2.6-2.707M4.68 8.816h1.376V6.2l1.832 2.617h1.42V4.183H7.932V6.8L6.099 4.183h-1.42zM16.132 4.56c-.837 0-1.46.68-1.46 1.585h-.008c0 .903.631 1.586 1.468 1.586.836 0 1.467-.683 1.468-1.586 0-.902-.632-1.585-1.468-1.585m6.314 0c-.836 0-1.468.68-1.468 1.585s.632 1.586 1.468 1.586c.837 0 1.468-.683 1.468-1.586 0-.902-.623-1.585-1.459-1.585zm16.433 1.061V3H37.12v2.621H34.5V7.38h7V5.62zm-1.75 1.989L37.12 10h1.758V8.894c0-.834-.877-1.284-1.747-1.284"></path>
               </svg>
               <span class="blind">네이버페이 \x3C!-- -->플러스 \x3C!-- -->가맹점</span>
            </span>
         </div>
         <div class="product_detail_info__9TVzi">마몽드 민트 포어 클리어 클렌징밤 100ml</div>
         <div class="product_delivery_info__XiQYY"></div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">18,290</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>무료
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE">
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">네이버페이 포인트 최대\x3C!-- -->&nbsp;<b>182</b>원 적립</span></div>
      </div>
      <button type="button" class="sellerBenefitArea_btn_detail__QprRp _nlog_click" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-area="prc.dtl" data-shp-area-type="action" data-shp-area-id="dtl">
         <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerBenefitArea_svg_arrow__rfJHN">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="m3 10.333 5-5 5 5"></path>
         </svg>
         <span class="blind">상세정보 펼쳐보기</span>
      </button>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=3gmLE3%2Bny7xZ2%2FyV%2FURnYP%2F%2F%2Fw%3D%3DsH8VNe5b7ozetxcwkZP1HMPBjYA9qFYM4Y1SLr60chbCuwCsGyyZWeWoAY4g1fFPiWlcHtA%2FdbheD8Mcmuh5oCPbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6GIKgB05tc58K6V4FeKVpb8v%2BCQJDe4aNqFlIakPKb%2BZgeqPKlMvnydJCmtnF73d%2Bc3bjiHfL3AjLN0eAK5MaPuqYJzcCZYGbjIvQ%2FqU3cELen%2FGb7%2Fk3Fz8UImzSrGBpxgjFjeHkqahpDR%2FgK91NnCZNnLelJqnp%2BM8jiWvZbecg4cQwy3v%2BW0q9UCxIb204g9RpqEXBNQtJRn%2Be%2Fw339OAEukHmtvVhQs4Octa1oUwQhkkHXK4%2FmSRy5icYE%2F27v8FFGWTt6TvhR6LH7gW7YfRYhKLtdg7swmDWrx2f8wBnLWr5bIATsGIqYgXFU1p9VLQKkfyekG3n1r4YrjUvmcVXAGEenaf1QJHtnURgrnNBLYpKMSnvrOumo%2BtgyKQlQ5K3Xi9BthJ3zwMm%2FHoSoU1XeCq%2Fk30k%2F7%2BStDSsUAcRpqbWN4ywpa3ekVdWUfCOaglN5sh3qDJF2f6ZsqYCsYahRm3qwDgqokfrksdKg4XF60U%2BpT7nMXfl899kSy5f9k0WzqIVComXUH%2F94%2B1eDujZtcqJMNQxLDKfdTg4gqKINN9RwalG9jaYNyWn%2FJbyN2EeEGZG3bkm7GfATsuEzJZVHZOD4zG%2BN4T2l10bBiI%3D&amp;nvMid=60656307002&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="60656307002" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="5" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;[마몽드] 마몽드 민트 포어 클리어 클렌징밤 100ml - 투명&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;18300&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;NORMAL&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=3gmLE3%2Bny7xZ2%2FyV%2FURnYP%2F%2F%2Fw%3D%3DsH8VNe5b7ozetxcwkZP1HMPBjYA9qFYM4Y1SLr60chbCuwCsGyyZWeWoAY4g1fFPiWlcHtA%2FdbheD8Mcmuh5oCPbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6GIKgB05tc58K6V4FeKVpb8v%2BCQJDe4aNqFlIakPKb%2BZgeqPKlMvnydJCmtnF73d%2Bc3bjiHfL3AjLN0eAK5MaPuqYJzcCZYGbjIvQ%2FqU3cELen%2FGb7%2Fk3Fz8UImzSrGBpxgjFjeHkqahpDR%2FgK91NnCZNnLelJqnp%2BM8jiWvZbecg4cQwy3v%2BW0q9UCxIb204g9RpqEXBNQtJRn%2Be%2Fw339OAEukHmtvVhQs4Octa1oUwQhkkHXK4%2FmSRy5icYE%2F27v8FFGWTt6TvhR6LH7gW7YfRYhKLtdg7swmDWrx2f8wBnLWr5bIATsGIqYgXFU1p9VLQKkfyekG3n1r4YrjUvmcVXAGEenaf1QJHtnURgrnNBLYpKMSnvrOumo%2BtgyKQlQ5K3Xi9BthJ3zwMm%2FHoSoU1XeCq%2Fk30k%2F7%2BStDSsUAcRpqbWN4ywpa3ekVdWUfCOaglN5sh3qDJF2f6ZsqYCsYahRm3qwDgqokfrksdKg4XF60U%2BpT7nMXfl899kSy5f9k0WzqIVComXUH%2F94%2B1eDujZtcqJMNQxLDKfdTg4gqKINN9RwalG9jaYNyWn%2FJbyN2EeEGZG3bkm7GfATsuEzJZVHZOD4zG%2BN4T2l10bBiI%3D&amp;nvMid=60656307002&amp;catId=50022419&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="490979" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;CPS&quot;},{&quot;key&quot;:&quot;agency_no&quot;,&quot;value&quot;:&quot;1&quot;}]"><span class="blind">[마몽드] 마몽드 민트 포어 클리어 클렌징밤 100ml - 투명\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC"><span class="product_name__ICxMt">신세계V</span></div>
         <div class="product_detail_info__9TVzi">[마몽드] 마몽드 민트 포어 클리어 클렌징밤 100ml - 투명</div>
         <div class="product_delivery_info__XiQYY"></div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">18,300</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>2,500원 포함
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE"></div>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_recommend_text__eDMUf">최저가에 2,800원 보태면 빠른배송 받아요.</div>
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=GDReDpfziaPkW7LT7Cwd9f%2F%2F%2Fw%3D%3Ds%2BTCS9APIXOpiecFTpzqOIQFtx9rxjGQA%2BJr6TwDvVkePOGNo6Dkl7kSipl%2FGx1ApBW4VbYZyI3g1SX6dfmFgpPbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h67aABjxDPkzmle4i5GmlswosuEZUvzzuvR793C4qMUtNHJrPl4NnYI%2B5G2JfPIrYHWQ%2F1NJbHrS0GwKqBcCJ%2Febc5AEVM01ssawaevIVNP98%2B7%2Flq1VTrw4TH87bpUm%2F0rFQXCRGUam%2FVrNttySdNWL1z4adXJXUkUis69LBUoywDD%2FDOoEd4jXYSwyOEhY9wIix%2F6LXYEAHMJ5Dza79qBd9%2BKy%2Fm0d%2BgYWHtEf61Jo4To3%2FbDCXuVuzfJwakZGpuD20S1ph8dnRnv4MLAjtnMs8vIPhQ1IF1XxKv%2FpjFE6LV%2F2%2FfwpJl7BYl%2FNXTwyAXFqe4tmz3dcF3zXz3oHyxU8b9fe38o2Eslxa66FmBFHanvqSUApTqIknIyPXGKTqIiYeX88ou0g1UoVbRlYGGvg3RyNXrFFYfOQBdoUvv379s91Ox0dn6psyY%2BZI%2Fjl6aqRrXC48SxM8LA7rLYLUlmoWocQmMpE8wKtkpPgB8tYLtJX3TIoYT31ityfmx02o5auWG4z2QRvBtWvQJHwkurNa4Q81Wi3BEHOYY10pzsO16JlSU33E0oP17WWoK13vE9Who%2Btyvff%2F2EsT4MfILzg%3D%3D&amp;nvMid=60676582265&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="60676582265" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="6" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;마몽드 [하프클럽]민트 포어 클리어 클렌징밤 100ml&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;18800&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;FASTDLVRY&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=GDReDpfziaPkW7LT7Cwd9f%2F%2F%2Fw%3D%3Ds%2BTCS9APIXOpiecFTpzqOIQFtx9rxjGQA%2BJr6TwDvVkePOGNo6Dkl7kSipl%2FGx1ApBW4VbYZyI3g1SX6dfmFgpPbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h67aABjxDPkzmle4i5GmlswosuEZUvzzuvR793C4qMUtNHJrPl4NnYI%2B5G2JfPIrYHWQ%2F1NJbHrS0GwKqBcCJ%2Febc5AEVM01ssawaevIVNP98%2B7%2Flq1VTrw4TH87bpUm%2F0rFQXCRGUam%2FVrNttySdNWL1z4adXJXUkUis69LBUoywDD%2FDOoEd4jXYSwyOEhY9wIix%2F6LXYEAHMJ5Dza79qBd9%2BKy%2Fm0d%2BgYWHtEf61Jo4To3%2FbDCXuVuzfJwakZGpuD20S1ph8dnRnv4MLAjtnMs8vIPhQ1IF1XxKv%2FpjFE6LV%2F2%2FfwpJl7BYl%2FNXTwyAXFqe4tmz3dcF3zXz3oHyxU8b9fe38o2Eslxa66FmBFHanvqSUApTqIknIyPXGKTqIiYeX88ou0g1UoVbRlYGGvg3RyNXrFFYfOQBdoUvv379s91Ox0dn6psyY%2BZI%2Fjl6aqRrXC48SxM8LA7rLYLUlmoWocQmMpE8wKtkpPgB8tYLtJX3TIoYT31ityfmx02o5auWG4z2QRvBtWvQJHwkurNa4Q81Wi3BEHOYY10pzsO16JlSU33E0oP17WWoK13vE9Who%2Btyvff%2F2EsT4MfILzg%3D%3D&amp;nvMid=60676582265&amp;catId=50022419&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="1243359" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;CPS&quot;},{&quot;key&quot;:&quot;agency_no&quot;,&quot;value&quot;:&quot;143&quot;}]"><span class="blind">마몽드 [하프클럽]민트 포어 클리어 클렌징밤 100ml\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC">
            <span class="product_name__ICxMt">롯데ON</span>
            <span class="product_icon_npay__e1IUX">
               <svg xmlns="http://www.w3.org/2000/svg" height="13" fill="none" viewBox="0 0 36 13" class="svg_npay">
                  <path fill="#00C05A" d="M0 6.5A6.5 6.5 0 0 1 6.5 0h22.533a6.5 6.5 0 1 1 0 13H6.5A6.5 6.5 0 0 1 0 6.5" data-color="#00C05A"></path>
                  <path fill="#fff" d="M6.5 1.733a4.767 4.767 0 1 1-.001 9.533A4.767 4.767 0 0 1 6.5 1.733m9.482 1.526a2.866 2.866 0 0 1 0 5.725 2.54 2.54 0 0 1-1.526-.481v2.013H13V3.382h1.406v.393a2.55 2.55 0 0 1 1.576-.516m12.899 7.257h-1.469l1.013-2.261-2.437-4.871h1.506l1.621 3.332 1.467-3.332 1.484-.002zm-6.592-7.257a2.55 2.55 0 0 1 1.576.516v-.393h1.408v5.477h-1.408v-.393a2.55 2.55 0 0 1-1.576.518 2.866 2.866 0 0 1 0-5.725M4.045 8.955h1.46V6.183l1.944 2.772h1.505v-4.91H7.495v2.772L5.551 4.046H4.045zm11.742-4.51c-.886 0-1.546.72-1.546 1.677h-.009c0 .955.67 1.678 1.555 1.678.886 0 1.555-.723 1.555-1.678s-.669-1.678-1.555-1.678Zm6.69 0c-.887 0-1.556.72-1.556 1.677s.67 1.678 1.556 1.678c.885 0 1.554-.723 1.554-1.678s-.66-1.678-1.547-1.678h-.007Z"></path>
               </svg>
               <span class="blind">네이버페이 \x3C!-- -->가맹점</span>
            </span>
         </div>
         <div class="product_detail_info__9TVzi">마몽드 [하프클럽]민트 포어 클리어 클렌징밤 100ml</div>
         <div class="product_delivery_info__XiQYY">
            <div class="deliveryBadge_fast_delivery__UHH09">
               <span class="deliveryBadge_type__8tVDQ">빠른배송</span>
               <div class="desc">지금 주문 시 다음 영업일 발송</div>
            </div>
         </div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">18,800</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>무료
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE">
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">네이버페이 포인트 최대\x3C!-- -->&nbsp;<b>188</b>원 적립</span></div>
      </div>
      <button type="button" class="sellerBenefitArea_btn_detail__QprRp _nlog_click" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-area="prc.dtl" data-shp-area-type="action" data-shp-area-id="dtl">
         <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerBenefitArea_svg_arrow__rfJHN">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="m3 10.333 5-5 5 5"></path>
         </svg>
         <span class="blind">상세정보 펼쳐보기</span>
      </button>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_recommend_text__eDMUf">할인/적립 적용 시 가장 혜택이 큰 상품이에요.</div>
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=WcaMNvKZ89U64ZEoCoA%2F%2Ff%2F%2F%2Fw%3D%3DsesFXXqsc0Kd%2Fxr5PaDXKF63eF6bsJ1RbLKHxEy%2BUxgwfCpUdG8pWHwPs1VNoYwbizauLRMDKlQlobgA5sAKR%2FPbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6JxfYBSrxU%2BHc8r%2BjyXxpORDfSDBvRkBad9fdnOvVrJGOfrEY5%2Fy6V9IZUBE95pSRLuJhR6zSoDsw1%2FtXzpSJIUod4BNOc%2Bz6C364q1to5BxVXemfpmeX70wC2wQT5nyibo9lIhVIFmQRDoR4vt7S%2Bjp5Py9nzP7Ktq73oNRNjiolQgM%2FrM%2Bez4VHvDEzK%2Bbie%2FLklDdiTEUHDKYl2QebXi7%2F4PVlcfcAwNvmDgHzgSHCgyt%2FXXfk08Hj1%2FizOSkEkvCnoeqXO%2BwIU302ydsyEKIB676OraNHWjq%2FsTTGyhz%2FONFUWoDS2WhJ%2BNyPPKU7G8CF3RIxOkT91DgrxA9izHJyFWiz4GYC1dfoEoZubwYEUCEGy74T52hp%2Fy758zbgpKxYO4b8GXCfie3brQr4OORhm%2BStyVIlCKtoqqGYMkt1tEqTGyW7EjX%2FmrnZGj0P8J65uK9otc1cYJP6039KjAI4TS4e8L9p%2BQneQIfEMIU%3D&amp;nvMid=91097120379&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slcf&quot;}]" data-shp-contents-id="91097120379" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="7" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;[본사운영] 마몽드 민트 포어클리어 클렌징밤&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;19400&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_arv_ymd&quot;,&quot;value&quot;:&quot;2026-07-21&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;SELLER_GUARANTEE&quot;},{&quot;key&quot;:&quot;nfa_dlv_tag&quot;,&quot;value&quot;:&quot;TOMORROW&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;official&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=WcaMNvKZ89U64ZEoCoA%2F%2Ff%2F%2F%2Fw%3D%3DsesFXXqsc0Kd%2Fxr5PaDXKF63eF6bsJ1RbLKHxEy%2BUxgwfCpUdG8pWHwPs1VNoYwbizauLRMDKlQlobgA5sAKR%2FPbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6JxfYBSrxU%2BHc8r%2BjyXxpORDfSDBvRkBad9fdnOvVrJGOfrEY5%2Fy6V9IZUBE95pSRLuJhR6zSoDsw1%2FtXzpSJIUod4BNOc%2Bz6C364q1to5BxVXemfpmeX70wC2wQT5nyibo9lIhVIFmQRDoR4vt7S%2Bjp5Py9nzP7Ktq73oNRNjiolQgM%2FrM%2Bez4VHvDEzK%2Bbie%2FLklDdiTEUHDKYl2QebXi7%2F4PVlcfcAwNvmDgHzgSHCgyt%2FXXfk08Hj1%2FizOSkEkvCnoeqXO%2BwIU302ydsyEKIB676OraNHWjq%2FsTTGyhz%2FONFUWoDS2WhJ%2BNyPPKU7G8CF3RIxOkT91DgrxA9izHJyFWiz4GYC1dfoEoZubwYEUCEGy74T52hp%2Fy758zbgpKxYO4b8GXCfie3brQr4OORhm%2BStyVIlCKtoqqGYMkt1tEqTGyW7EjX%2FmrnZGj0P8J65uK9otc1cYJP6039KjAI4TS4e8L9p%2BQneQIfEMIU%3D&amp;nvMid=91097120379&amp;catId=50022419&quot;},{&quot;key&quot;:&quot;chnl_prod_no&quot;,&quot;value&quot;:&quot;13552610026&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="2505020" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;SHOPN&quot;},{&quot;key&quot;:&quot;chnl_no&quot;,&quot;value&quot;:&quot;100965467&quot;}]"><span class="blind">[본사운영] 마몽드 민트 포어클리어 클렌징밤\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC">
            <span class="product_name__ICxMt">마몽드</span><span class="badgeCertified_badge_certified__tD3Ih">공식</span>
            <span class="product_icon_npay__e1IUX">
               <svg xmlns="http://www.w3.org/2000/svg" width="45" height="13" fill="none" viewBox="0 0 45 13" class="svg_npay">
                  <defs>
                     <linearGradient id="IconCommonNpayPlus_svg___R_scjq6hqav5tbb_" x1=".5" x2="44.5" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset=".636" stop-color="#00BC55"></stop>
                        <stop offset=".819" stop-color="#0A9EFA"></stop>
                     </linearGradient>
                  </defs>
                  <path fill="url(#IconCommonNpayPlus_svg___R_scjq6hqav5tbb_)" d="M.5 6.5A6.5 6.5 0 0 1 7 0h31a6.5 6.5 0 1 1 0 13H7A6.5 6.5 0 0 1 .5 6.5"></path>
                  <path fill="#fff" d="M6.993 2c1.192 0 2.335.474 3.178 1.318a4.503 4.503 0 0 1-1.458 7.34 4.49 4.49 0 0 1-4.897-.976A4.502 4.502 0 0 1 6.993 2m9.323 1.44a2.704 2.704 0 0 1 2.6 2.706 2.703 2.703 0 0 1-2.6 2.706 2.4 2.4 0 0 1-1.441-.455v1.904H13.5V3.556h1.328v.372a2.4 2.4 0 0 1 1.488-.489m12.177 6.86h-1.387l.956-2.137-2.3-4.605h1.422l1.53 3.149 1.386-3.15 1.4-.001zM22.27 3.44a2.4 2.4 0 0 1 1.488.488v-.372h1.328v5.18h-1.328v-.374a2.4 2.4 0 0 1-1.488.49 2.703 2.703 0 0 1-2.6-2.706 2.71 2.71 0 0 1 2.6-2.707M4.68 8.816h1.376V6.2l1.832 2.617h1.42V4.183H7.932V6.8L6.099 4.183h-1.42zM16.132 4.56c-.837 0-1.46.68-1.46 1.585h-.008c0 .903.631 1.586 1.468 1.586.836 0 1.467-.683 1.468-1.586 0-.902-.632-1.585-1.468-1.585m6.314 0c-.836 0-1.468.68-1.468 1.585s.632 1.586 1.468 1.586c.837 0 1.468-.683 1.468-1.586 0-.902-.623-1.585-1.459-1.585zm16.433 1.061V3H37.12v2.621H34.5V7.38h7V5.62zm-1.75 1.989L37.12 10h1.758V8.894c0-.834-.877-1.284-1.747-1.284"></path>
               </svg>
               <span class="blind">네이버페이 \x3C!-- -->플러스 \x3C!-- -->가맹점</span>
            </span>
         </div>
         <div class="product_detail_info__9TVzi">[본사운영] 마몽드 민트 포어클리어 클렌징밤</div>
         <div class="product_delivery_info__XiQYY">
            <div class="NDeliveryBadge_n_delivery__B_j_J" style="background-color:transparent">
               <svg xmlns="http://www.w3.org/2000/svg" width="73" height="14" fill="none" viewBox="0 0 73 14" class="NDeliveryBadge_svg_icon__mbR3S">
                  <path fill="url(#IconNDeliveryTomorrow_svg___R_b4jq6hqav5tbb_)" d="m23.38 7.07-1.852-4.222a1.02 1.02 0 0 0-.936-.608H19.25l.163-1.394A.768.768 0 0 0 18.639 0H7.019c-.518 0-.945.378-1.006.876L4.782 11.262c-.072.587.407 1.105 1.007 1.105H7.1A2.39 2.39 0 0 0 9.381 14a2.39 2.39 0 0 0 2.278-1.633h4.406A2.39 2.39 0 0 0 18.344 14a2.39 2.39 0 0 0 2.279-1.633h1.546c.519 0 .946-.378 1.007-.876l.387-3.236c.05-.409-.01-.817-.173-1.185z"></path>
                  <path fill="#9EF3C7" d="M21.782 3.415h-1.098a.295.295 0 0 0-.295.26l-.305 2.598a.583.583 0 0 0 .59.647h2.645z"></path>
                  <path fill="#18D161" d="m3.826 9.28.152-1.284H1.15a.13.13 0 0 0-.122.1L.906 9.14c0 .07.05.13.122.13h2.798zm.732-6.193H2.503a.13.13 0 0 0-.122.1l-.122 1.055c0 .07.05.13.122.13h2.024zm-.285 2.459H.244a.13.13 0 0 0-.122.1L0 6.7c0 .07.05.13.122.13H4.12l.153-1.285Z"></path>
                  <path fill="#fff" d="m14.498 6.622-2.462-3.456H9.991V9.61h2.137V6.154l2.462 3.455h2.045V3.166h-2.137z"></path>
                  <path fill="var(--ndelivery-text-color, #149F4B)" d="m68.298 6.19.01-.05.122-1.015h-1.577l-.122 1.065h-4.609l-.142 1.185h10.713l.143-1.185zM69.58 8.5h-4.72c-1.333 0-2.31.768-2.432 1.903-.06.497.051.916.326 1.234l.03.03c.346.379.896.578 1.598.578h4.72c1.354 0 2.31-.757 2.442-1.922.051-.488-.06-.906-.325-1.215-.326-.398-.906-.607-1.618-.607h-.02Zm.367 1.903c-.04.378-.387.657-.763.657h-4.507c-.204 0-.387-.05-.52-.21a.67.67 0 0 1-.152-.537v-.03c.061-.368.417-.607.794-.607h4.507c.214 0 .366.06.499.209a.65.65 0 0 1 .152.508zM67.79 2.934l.173.349c.264.538.773.946 1.505 1.215l.061.03c.723.259 1.659.418 2.778.458l.132-1.145a9 9 0 0 1-1.444-.18 4.2 4.2 0 0 1-1.303-.488 2.3 2.3 0 0 1-.824-.846 1.9 1.9 0 0 1-.203-.896H67.29a2.5 2.5 0 0 1-.417.916 3 3 0 0 1-1.017.836 5.2 5.2 0 0 1-1.394.488c-.458.09-.967.15-1.516.18l-.132 1.145c1.129-.05 2.106-.21 2.91-.478q1.205-.406 1.83-1.245l.143-.19.102-.129-.01-.02Zm-39.903 7.498.03-.259 1.007-8.533H27.48l-1.19 10.107h4.191l.163-1.315zm8.017-8.972-.488 4.133h-1.567l.04-.269.448-3.813h-1.343l-1.261 10.634h1.353l.62-5.247h1.547l-.02.268-.611 5.108h1.384l1.271-10.813h-1.373Zm4.192 9.729h7.681l-.122 1.065h-9.147l.346-2.997h7.499l.101-.816h-7.58l.123-1.066h9.024l-.336 2.998h-7.488zm7.05-9.729-.59 4.93h1.587l.58-4.93zm-2.197 2.281c.071-.627-.081-1.165-.427-1.563-.407-.468-1.089-.717-1.903-.717h-.895c-1.587 0-2.778.936-2.95 2.34v.02l-.031.249c-.071.627.081 1.165.427 1.573.407.468 1.079.717 1.903.717h.895c1.597 0 2.788-.946 2.95-2.36l.031-.249zm-1.597.309c-.082.657-.6 1.085-1.323 1.085h-.6c-.377 0-.702-.13-.906-.358-.183-.21-.264-.488-.224-.807l.031-.219c.081-.657.6-1.085 1.323-1.085h.6c.386 0 .702.13.905.358.184.21.265.488.224.807l-.02.209zm10.764-2.46-.417 3.515h-1.68v-.08l.418-3.435h-1.373l-1.211 10.296h4.405l1.21-10.296zm-.57 4.82-.488 4.152h-1.68v-.08l.51-4.162h1.678v.08zm6.003-4.95-.478 4.133h-1.364l.031-.269.448-3.813h-1.353L55.58 12.145h1.353l.61-5.247h1.364l-.02.268-.61 5.108h1.383l1.272-10.813h-1.384Z"></path>
                  <defs>
                     <linearGradient id="IconNDeliveryTomorrow_svg___R_b4jq6hqav5tbb_" x1="19.885" x2="4.387" y1="16.957" y2=".756" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#02B74A"></stop>
                        <stop offset="1" stop-color="#27E67D"></stop>
                     </linearGradient>
                  </defs>
               </svg>
               <span class="blind">내일배송</span>
               <div class="desc">7.21.(화) 도착</div>
            </div>
         </div>
         <div class="sellerReviewSummary_review_summary__KA__j">
            <div class="sellerReviewSummary_star_area__cgrZv">
               <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerReviewSummary_svg_star__l2jxH">
                  <path fill="#FF3D25" fill-rule="evenodd" d="m6.3 5.854-.39.005-3.487.047c-.405.005-.578.487-.26.723l3.086 2.289-.109.34-.99 3.131c-.116.364.318.664.653.451l3.196-2.03.311.197 2.885 1.833c.335.213.769-.087.653-.451L10.75 8.918l.297-.22 2.788-2.07c.318-.235.145-.717-.26-.722l-3.877-.052L8.406 2.36c-.135-.362-.68-.362-.813 0z" clip-rule="evenodd"></path>
               </svg>
               <span class="blind">평점</span><em class="sellerReviewSummary_score___nDSA">4.9</em>
            </div>
            <span class="sellerReviewSummary_count___KPNX">리뷰 \x3C!-- -->376</span>
         </div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">19,400</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>2,500원 포함
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE">
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">네이버페이 포인트 최대\x3C!-- -->&nbsp;<b>169</b>원 적립</span></div>
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">롯데카드 외 1개 카드\x3C!-- -->&nbsp;최대&nbsp;<b>850</b>원 할인</span></div>
      </div>
      <button type="button" class="sellerBenefitArea_btn_detail__QprRp _nlog_click" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-area="prc.dtl" data-shp-area-type="action" data-shp-area-id="dtl">
         <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerBenefitArea_svg_arrow__rfJHN">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="m3 10.333 5-5 5 5"></path>
         </svg>
         <span class="blind">상세정보 펼쳐보기</span>
      </button>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=Bjjd%2B8BtUSULoCUXAop97P%2F%2F%2Fw%3D%3DsEGRLAtjm3JWzlEjSwx4mQPD%2BC3U5e%2BkvjviO05FIuARGIymHYqjMWjRsz5wlbs7piLy5%2BWSoaCUVgKmp4UUV8PbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6xkryWrrrkggsp9PjxlIs4Zfrz6GgwO57tjQcSKt7WgoVVksBEcSVpS7LPBza82KkIlXXMgjJybtFDIV10jteIZEHsJEMpauiQ7Pkn0b%2Fbv9ZMlQeIKblpXhf2plkCZHcaoY759tYxOLUzeblilA%2BBYBsJjzV%2F3vl5Lmd9HbkUGJkRaNOLP6Xcjkpmu4jqy7LY71F7XOJydmLTLOPHIOgezQ%2FOI8oewubE4JMisSW8oVAcxlVnAV%2FdxGCYFRyEZgTssP%2Bb1lLMghnElPcSpBQr3Xo3d2jF9w8TP%2BKVTrb5AUHiv9k0Nf1L6%2BWOmUzIjTpTVd4Kr%2BTfST%2Fv5K0NKxQBzEchmujNhWaRkgf1uylqz%2BsJei2Wvir%2F5VjQK9RQG00eg%2FD0x%2BPyDnT990E0LmewkMOxRM%2BaVjahJ4nC7znoaXMxtzBbf1C%2FBe33HakXvN8XZYFdMBXRrUqt%2FRUKqHtWn%2B403y5iFNYNddxlp70ry944qnHHHNHnYq6qV%2FIDlqA&amp;nvMid=60783136082&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="60783136082" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="8" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;마몽드 마몽드 민트 포어 클리어 클렌징 밤 100mL&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;19410&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;NORMAL&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=Bjjd%2B8BtUSULoCUXAop97P%2F%2F%2Fw%3D%3DsEGRLAtjm3JWzlEjSwx4mQPD%2BC3U5e%2BkvjviO05FIuARGIymHYqjMWjRsz5wlbs7piLy5%2BWSoaCUVgKmp4UUV8PbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h6xkryWrrrkggsp9PjxlIs4Zfrz6GgwO57tjQcSKt7WgoVVksBEcSVpS7LPBza82KkIlXXMgjJybtFDIV10jteIZEHsJEMpauiQ7Pkn0b%2Fbv9ZMlQeIKblpXhf2plkCZHcaoY759tYxOLUzeblilA%2BBYBsJjzV%2F3vl5Lmd9HbkUGJkRaNOLP6Xcjkpmu4jqy7LY71F7XOJydmLTLOPHIOgezQ%2FOI8oewubE4JMisSW8oVAcxlVnAV%2FdxGCYFRyEZgTssP%2Bb1lLMghnElPcSpBQr3Xo3d2jF9w8TP%2BKVTrb5AUHiv9k0Nf1L6%2BWOmUzIjTpTVd4Kr%2BTfST%2Fv5K0NKxQBzEchmujNhWaRkgf1uylqz%2BsJei2Wvir%2F5VjQK9RQG00eg%2FD0x%2BPyDnT990E0LmewkMOxRM%2BaVjahJ4nC7znoaXMxtzBbf1C%2FBe33HakXvN8XZYFdMBXRrUqt%2FRUKqHtWn%2B403y5iFNYNddxlp70ry944qnHHHNHnYq6qV%2FIDlqA&amp;nvMid=60783136082&amp;catId=50022419&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="114" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;CPS&quot;},{&quot;key&quot;:&quot;agency_no&quot;,&quot;value&quot;:&quot;177&quot;}]"><span class="blind">마몽드 마몽드 민트 포어 클리어 클렌징 밤 100mL\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC"><span class="product_name__ICxMt">옥션</span></div>
         <div class="product_detail_info__9TVzi">마몽드 마몽드 민트 포어 클리어 클렌징 밤 100mL</div>
         <div class="product_delivery_info__XiQYY"></div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">19,410</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>2,500원 포함
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE"></div>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=tu0P0jKwE412MWRbO1Z0Y%2F%2F%2F%2Fw%3D%3Dsdgxb0myn67FT%2F93vf%2FsxnrUd0x%2BFT4UNj529dWP2BjyzHNdzkAbQB9voESKT3daMfnNtZf2FVD035cc8BXIk1vbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h641JNpZxJSfB8BCAmClJf%2FrPiPYnnzhtcFjcbGGA4wKi0wDOSx0WSIo5DGuipDkC7kiwAM0L0jPq5txJJwl4SeYiX7byV23OP%2BV1nSfz3w9TSFCGYoySBPWKw71WiSr0oHc%2F%2FlL35nHLoq%2Fe2Yf%2BoePA9mlne08DUlgu4s9l8s5NAoxdqHx69Y9g%2BjB78egpZ73EDCyw3MeRzkwDhNY1BMJ%2Bczglh2ruMN2WDc8P%2BZj%2FbwJm2RQ5qSlUKxad9t9hyXMe9xDMZLGzYNdGvHhVZNO6BZb7j3tqpRQrUEoCxybIWHKdJMrMUs3SkD2RcT7flJ%2B9KY2PWFB%2BBy1CrhcxyWYkRHVpEViw9C%2B9Po%2FY8FPjfmyWaeIapepB39WmhL1yI7noDdyblxGjnDTX%2BDAR6%2Fgky4LIFH774c9EVKp9gQjReAy11DnsgbcR8Ou3W4i98rUBBiza84%2F5KcXQKQFDzWodlPPTH2UfNGYojenrIzs5TVNfYI1ENotpBgXjq8oBBOi79dpgEk2joGfKzcniO1oUeac28NGYf57ssl2Tw4uVrypSOcyh2zJN0AU9sB4itRIf57QTYYDEfT7Y62TcD6kfcFXWstkWtWWmybOVmX7ShcGY%2BXCrUk6F%2FNEfkewfoXZYFdMBXRrUqt%2FRUKqHtWn%2B403y5iFNYNddxlp70ry944qnHHHNHnYq6qV%2FIDlqA&amp;nvMid=60521834967&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="60521834967" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="9" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;[마몽드] 민트 포어 클리어 클렌징밤 100ml&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;20000&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;NORMAL&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=tu0P0jKwE412MWRbO1Z0Y%2F%2F%2F%2Fw%3D%3Dsdgxb0myn67FT%2F93vf%2FsxnrUd0x%2BFT4UNj529dWP2BjyzHNdzkAbQB9voESKT3daMfnNtZf2FVD035cc8BXIk1vbmjHjR6nsY33K0z%2B7a0rsi5LaSFjiGCuj0dr%2B013h641JNpZxJSfB8BCAmClJf%2FrPiPYnnzhtcFjcbGGA4wKi0wDOSx0WSIo5DGuipDkC7kiwAM0L0jPq5txJJwl4SeYiX7byV23OP%2BV1nSfz3w9TSFCGYoySBPWKw71WiSr0oHc%2F%2FlL35nHLoq%2Fe2Yf%2BoePA9mlne08DUlgu4s9l8s5NAoxdqHx69Y9g%2BjB78egpZ73EDCyw3MeRzkwDhNY1BMJ%2Bczglh2ruMN2WDc8P%2BZj%2FbwJm2RQ5qSlUKxad9t9hyXMe9xDMZLGzYNdGvHhVZNO6BZb7j3tqpRQrUEoCxybIWHKdJMrMUs3SkD2RcT7flJ%2B9KY2PWFB%2BBy1CrhcxyWYkRHVpEViw9C%2B9Po%2FY8FPjfmyWaeIapepB39WmhL1yI7noDdyblxGjnDTX%2BDAR6%2Fgky4LIFH774c9EVKp9gQjReAy11DnsgbcR8Ou3W4i98rUBBiza84%2F5KcXQKQFDzWodlPPTH2UfNGYojenrIzs5TVNfYI1ENotpBgXjq8oBBOi79dpgEk2joGfKzcniO1oUeac28NGYf57ssl2Tw4uVrypSOcyh2zJN0AU9sB4itRIf57QTYYDEfT7Y62TcD6kfcFXWstkWtWWmybOVmX7ShcGY%2BXCrUk6F%2FNEfkewfoXZYFdMBXRrUqt%2FRUKqHtWn%2B403y5iFNYNddxlp70ry944qnHHHNHnYq6qV%2FIDlqA&amp;nvMid=60521834967&amp;catId=50022419&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="248430" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;CPS&quot;}]"><span class="blind">[마몽드] 민트 포어 클리어 클렌징밤 100ml\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC"><span class="product_name__ICxMt">29CM</span></div>
         <div class="product_detail_info__9TVzi">[마몽드] 민트 포어 클리어 클렌징밤 100ml</div>
         <div class="product_delivery_info__XiQYY"></div>
         <div class="sellerReviewSummary_review_summary__KA__j"><span class="sellerReviewSummary_count___KPNX">리뷰 \x3C!-- -->5</span></div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">20,000</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>무료
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE"></div>
   </div>
</div>
<div class="product_seller_item__f8Ljo">
   <div class="product_seller_info_wrap__4Prtd">
      <a href="https://cr.shopping.naver.com/adcr?x=IPhzHsuFltiphKCB0nUxsf%2F%2F%2Fw%3D%3DsjgMgemFpvRyXVD2PBTUeDjBV6LIRaqkWP1QFLwIVhDbNKggjLmqEogE%2BNsQ8%2FXXvgf4FjDHqn%2F%2B0yNde95roOll56K%2FICAdvauSFKPgiNw%2FRALswUlZLreS%2BODKX1SL9q0FGjwN0%2FWWuIUIllDC7b2jfxrlRdP%2B%2B8wofkBODkfsqxdTQ10JVvyMJLJ69X53q08EtSzuSsnpnp6TJT5xfUYiBdkqoKhcovY%2BEwPHCmtPG5D0GGiUbDwMYBI37sI1RuhvkYND9rEMiC2sbv%2FGU8FaLRLcmoNnjNrcAPHsAanJle%2BmXISIlVVtjmRgH3P9sbvFEHu4A6qfFN3r8wJn839%2F5CAIL%2BfrFiZ%2Bd48QJ1Z7cb8Wsjd8HbqxnpAluh%2FCVtbE0ElbjDAUrMZrUZ6%2Fl%2BJWpInk6%2F%2BetLufC2L1cKxcup2c%2BiORPLURuPg40mfQ6TVd4Kr%2BTfST%2Fv5K0NKxQBzEchmujNhWaRkgf1uylqz9jUg2rTqppjLqO0e6PnxG2eg%2FD0x%2BPyDnT990E0LmewkNdMvJWwN4993T4s69pmo6m4fgCG6Fb46m8YUV%2FqBvhXZYFdMBXRrUqt%2FRUKqHtWn%2B403y5iFNYNddxlp70ry944qnHHHNHnYq6qV%2FIDlqA&amp;nvMid=60675942083&amp;catId=50022419" class="product_link_seller__sWgDe _nlog_click _nlog_impression_element" target="_blank" rel="noreferrer" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-filter_con="[{&quot;key&quot;:&quot;deliveryFee&quot;,&quot;value&quot;:&quot;ON&quot;},{&quot;key&quot;:&quot;fastDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;nDelivery&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npay&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;npayPlus&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;cardDiscount&quot;,&quot;value&quot;:&quot;OFF&quot;},{&quot;key&quot;:&quot;pagination&quot;,&quot;value&quot;:&quot;1&quot;}]" data-shp-area="prc.pd" data-shp-area-type="slot" data-shp-area-id="pd" data-shp-area-dtl="[{&quot;key&quot;:&quot;trtr&quot;,&quot;value&quot;:&quot;slc&quot;}]" data-shp-contents-id="60675942083" data-shp-contents-type="nv_mid" data-shp-contents-grp="prod" data-shp-contents-rank="10" data-shp-contents-dtl="[{&quot;key&quot;:&quot;prod_nm&quot;,&quot;value&quot;:&quot;마몽드 민트 포어 클리어 클렌징 밤 100ml&quot;},{&quot;key&quot;:&quot;price&quot;,&quot;value&quot;:&quot;15200&quot;},{&quot;key&quot;:&quot;brand_seq&quot;,&quot;value&quot;:&quot;11608&quot;},{&quot;key&quot;:&quot;nfa_type&quot;,&quot;value&quot;:&quot;NORMAL&quot;},{&quot;key&quot;:&quot;catalog_nv_mid&quot;,&quot;value&quot;:&quot;60675915720&quot;},{&quot;key&quot;:&quot;product_official_type&quot;,&quot;value&quot;:&quot;general&quot;},{&quot;key&quot;:&quot;window_type_yn&quot;,&quot;value&quot;:&quot;n&quot;},{&quot;key&quot;:&quot;landing_url&quot;,&quot;value&quot;:&quot;https://cr.shopping.naver.com/adcr?x=IPhzHsuFltiphKCB0nUxsf%2F%2F%2Fw%3D%3DsjgMgemFpvRyXVD2PBTUeDjBV6LIRaqkWP1QFLwIVhDbNKggjLmqEogE%2BNsQ8%2FXXvgf4FjDHqn%2F%2B0yNde95roOll56K%2FICAdvauSFKPgiNw%2FRALswUlZLreS%2BODKX1SL9q0FGjwN0%2FWWuIUIllDC7b2jfxrlRdP%2B%2B8wofkBODkfsqxdTQ10JVvyMJLJ69X53q08EtSzuSsnpnp6TJT5xfUYiBdkqoKhcovY%2BEwPHCmtPG5D0GGiUbDwMYBI37sI1RuhvkYND9rEMiC2sbv%2FGU8FaLRLcmoNnjNrcAPHsAanJle%2BmXISIlVVtjmRgH3P9sbvFEHu4A6qfFN3r8wJn839%2F5CAIL%2BfrFiZ%2Bd48QJ1Z7cb8Wsjd8HbqxnpAluh%2FCVtbE0ElbjDAUrMZrUZ6%2Fl%2BJWpInk6%2F%2BetLufC2L1cKxcup2c%2BiORPLURuPg40mfQ6TVd4Kr%2BTfST%2Fv5K0NKxQBzEchmujNhWaRkgf1uylqz9jUg2rTqppjLqO0e6PnxG2eg%2FD0x%2BPyDnT990E0LmewkNdMvJWwN4993T4s69pmo6m4fgCG6Fb46m8YUV%2FqBvhXZYFdMBXRrUqt%2FRUKqHtWn%2B403y5iFNYNddxlp70ry944qnHHHNHnYq6qV%2FIDlqA&amp;nvMid=60675942083&amp;catId=50022419&quot;}]" data-shp-contents-provider-type="mall_seq" data-shp-contents-provider-id="13" data-shp-contents-provider-dtl="[{&quot;key&quot;:&quot;adsr_type&quot;,&quot;value&quot;:&quot;CPS&quot;}]"><span class="blind">마몽드 민트 포어 클리어 클렌징 밤 100ml\x3C!-- -->로 이동하기</span></a>
      <div class="product_info_area__HepFc">
         <div class="product_mall_info__lvwVC">
            <span class="product_name__ICxMt">CJ온스타일</span>
            <span class="product_icon_npay__e1IUX">
               <svg xmlns="http://www.w3.org/2000/svg" height="13" fill="none" viewBox="0 0 36 13" class="svg_npay">
                  <path fill="#00C05A" d="M0 6.5A6.5 6.5 0 0 1 6.5 0h22.533a6.5 6.5 0 1 1 0 13H6.5A6.5 6.5 0 0 1 0 6.5" data-color="#00C05A"></path>
                  <path fill="#fff" d="M6.5 1.733a4.767 4.767 0 1 1-.001 9.533A4.767 4.767 0 0 1 6.5 1.733m9.482 1.526a2.866 2.866 0 0 1 0 5.725 2.54 2.54 0 0 1-1.526-.481v2.013H13V3.382h1.406v.393a2.55 2.55 0 0 1 1.576-.516m12.899 7.257h-1.469l1.013-2.261-2.437-4.871h1.506l1.621 3.332 1.467-3.332 1.484-.002zm-6.592-7.257a2.55 2.55 0 0 1 1.576.516v-.393h1.408v5.477h-1.408v-.393a2.55 2.55 0 0 1-1.576.518 2.866 2.866 0 0 1 0-5.725M4.045 8.955h1.46V6.183l1.944 2.772h1.505v-4.91H7.495v2.772L5.551 4.046H4.045zm11.742-4.51c-.886 0-1.546.72-1.546 1.677h-.009c0 .955.67 1.678 1.555 1.678.886 0 1.555-.723 1.555-1.678s-.669-1.678-1.555-1.678Zm6.69 0c-.887 0-1.556.72-1.556 1.677s.67 1.678 1.556 1.678c.885 0 1.554-.723 1.554-1.678s-.66-1.678-1.547-1.678h-.007Z"></path>
               </svg>
               <span class="blind">네이버페이 \x3C!-- -->가맹점</span>
            </span>
         </div>
         <div class="product_detail_info__9TVzi">마몽드 민트 포어 클리어 클렌징 밤 100ml</div>
         <div class="product_delivery_info__XiQYY"></div>
      </div>
      <div class="product_price_area__S9nB5 product_include_delivery_fee__VqNLD">
         <div class="product_price__E8CRW"><strong class="product_num__2YQYi">15,200</strong>원</div>
         <div class="DeliveryFee_delivery_fee__Ta83f DeliveryFee_include_delivery_fee__oPeJI product_delivery_fee__DuvgI">
            <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="DeliveryFee_svg_delivery__o8Lyb">
               <path stroke="currentColor" d="M12.24 11.6a1.201 1.201 0 0 0-2.4 0 1.2 1.2 0 0 0 1.2 1.2 1.2 1.2 0 0 0 1.2-1.2Zm-6.08 0a1.2 1.2 0 0 0-1.2-1.2c-.663 0-1.197.537-1.2 1.2a1.203 1.203 0 0 0 1.2 1.2 1.203 1.203 0 0 0 1.2-1.2Z" clip-rule="evenodd"></path>
               <path stroke="currentColor" stroke-linecap="square" d="M7.667 4v0a.333.333 0 0 0-.334-.333h-5A.333.333 0 0 0 2 4v4.333m1.667 3.334H2.333A.333.333 0 0 1 2 11.333v-3m0 0h7.333m0-.006v-2.66c0-.184.15-.334.334-.334h2.794c.126 0 .241.072.298.185l1.206 2.412a.3.3 0 0 1 .035.149v3.254c0 .184-.15.334-.333.334h-1.334m-6 0h3.334"></path>
            </svg>
            <span class="blind">배송비</span>착불
         </div>
      </div>
   </div>
   <div class="sellerBenefitArea_benefit_area__q39O1">
      <div class="sellerBenefitArea_scroll_area__hnwQE">
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">네이버페이 포인트 최대\x3C!-- -->&nbsp;<b>15</b>원 적립</span></div>
         <div class="sellerBenefitArea_benefit_item__8CQSl"><span class="sellerBenefitArea_benefit_text__j1ojw">이벤트</span></div>
      </div>
      <button type="button" class="sellerBenefitArea_btn_detail__QprRp _nlog_click" data-shp-page-key="100366007" data-shp-sti="shopping" data-shp-nsc="shopping.catalog" data-shp-inventory="prc" data-shp-area="prc.dtl" data-shp-area-type="action" data-shp-area-id="dtl">
         <svg xmlns="http://www.w3.org/2000/svg" height="16" fill="none" viewBox="0 0 16 16" class="sellerBenefitArea_svg_arrow__rfJHN">
            <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" d="m3 10.333 5-5 5 5"></path>
         </svg>
         <span class="blind">상세정보 펼쳐보기</span>
      </button>
   </div>
</div>`;

export default sellerItemsHTML;
